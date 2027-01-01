import os
from flask import Flask, redirect, render_template, request, Response, send_from_directory
from jinja2 import select_autoescape
from werkzeug.exceptions import HTTPException

from config import config
from pages import account, accounts, admin, api, browse, channels, home, search, watch, channel, embed, library, login, playlist, music_api, share as share_pages, get_preferred_template
from pages.backtube import LAYOUT_ENDPOINTS, backtube_pages
from helpers import accounts as user_accounts, cleanup, flv, library as user_library, player, recommendations, share, video_token, viewcount, visitor
from helpers.flags import LAYOUTS, get_layout, has_unknown_layout, use_layout
from helpers.formats import get_all_formatters
from helpers.gdata.params import requested_delivery
from helpers.proxy import proxy_handler

app = Flask('backtube')
app.jinja_env.autoescape = select_autoescape(
    enabled_extensions=(
        'html',
        'htm',
        'xml',
        'xhtml',
        'svg',
        'html.j2',
        'xml.j2',
    )
)

# signs a video's URL where a template builds it
app.add_template_global(video_token.video_url, 'signed_video_url')
app.add_template_global(requested_delivery)
app.add_template_global(share.watch_url, 'share_watch_url')
app.add_template_global(share.embed_url, 'share_embed_url')
app.jinja_env.globals['embed_versions'] = LAYOUTS
app.add_template_global(get_layout)
app.add_template_global(user_accounts.current_user)
app.add_template_global(user_accounts.display_name)
app.add_template_global(user_accounts.account_menu)
app.add_template_global(user_accounts.own_channel)
app.add_template_global(user_accounts.sign_out_url)
app.add_template_global(user_accounts.csrf_token)
app.add_template_global(user_accounts.account_picture)
app.add_template_global(user_library.is_subscribed)
app.add_template_global(user_library.my_rating)
app.add_template_global(user_library.playlist_choices)
app.add_template_global(user_library.comment_block)

# one worker per cycle deletes expired / unknown cache files (helpers/cleanup.py)
cleanup.start_scheduler()

backtube_pages.register_blueprint(account.bp)
backtube_pages.register_blueprint(admin.bp)
app.register_blueprint(backtube_pages)
app.register_blueprint(api.bp)
app.register_blueprint(music_api.bp)
app.register_blueprint(accounts.bp)
app.register_blueprint(channel.bp)

@app.before_request
def identify_visitor():
    """Only on pages: API clients, players and fragments don't start a visit."""

    if (
        request.endpoint in LAYOUT_ENDPOINTS
        or request.endpoint == 'login_route'
        or backtube_pages.name in request.blueprints
    ):
        visitor.identify()


app.after_request(visitor.save)


@app.before_request
def replace_unknown_layout():
    """Let a user whose cookie names an unknown layout choose another one.

    Only for pages: the fragments and data they load fall back to a known layout.
    """

    # /?version=2012 replaces the cookie by itself
    sets_layout = request.endpoint == 'home_route' and 'version' in request.args
    if request.endpoint in LAYOUT_ENDPOINTS and not sets_layout and has_unknown_layout():
        return redirect('/backtube')


def _custom_error_message(error: HTTPException) -> str:
    description = (error.description or '').strip()
    default_description = getattr(type(error), 'description', '')
    if not description or description == default_description:
        return ''
    return description


@app.errorhandler(HTTPException)
def http_error(error: HTTPException):
    return render_template(
        get_preferred_template('404'),
        error_code=error.code or 500,
        error_name=error.name or 'Error',
        error_message=_custom_error_message(error),
    ), error.code or 500

@app.context_processor
def formatters():
    return {**get_all_formatters(), 'guide_feeds': home.guide_feeds}

@app.get("/")
def home_route():
    return home.home_page()

@app.route("/login", methods=['GET', 'POST'])
def login_route():
    return login.login_page()

@app.get("/logout")
def logout_route():
    return login.logout()

@app.get("/feed/<feed_name>")
def feed_route(feed_name):
    return home.feed_page(feed_name)

@app.get("/videos")
def browse_route():
    return browse.videos_page()

@app.get("/movies")
def movies_route():
    return browse.movies_page()

@app.get(f"/<any({','.join(browse.CATEGORY_PAGES)}):name>")
def browse_category_route(name):
    return browse.category_page(name)

@app.route("/backtube_test")
def backtube_test():
    return Response(f"BackTube v{config.version}", status=200, content_type="text/plain")

@app.get("/guide_ajax")
def guide_ajax_route():
    if request.args.get('action_load_system_feed', '') == '1':
        return home.guide_ajax()
    if request.args.get('action_load_user_feed', '') == '1':
        return home.guide_user_ajax()

    return "Invalid request", 400

@app.get("/results")
def search_route():
    return search.results_page()

@app.get("/watch")
def watch_route():
    return watch.watch_page()

@app.get("/embed/<video_id>")
def embed_route(video_id):
    return embed.embed_page(video_id)

@app.get("/playlist")
def playlist_route():
    return playlist.playlist_page()

@app.get("/my_history")
def history_route():
    return library.history_page()

@app.get("/my_subscriptions")
def subscriptions_route():
    return library.subscriptions_page()

@app.get("/my_playlists")
def playlists_route():
    return library.playlists_page()

@app.get("/my_videos")
def uploads_route():
    return library.uploads_page()

@app.get("/channels")
def channels_route():
    return channels.channels_page()

@app.get("/playlist_bar_ajax")
def playlist_bar_ajax_route():
    if request.args.get('action_get_playlists_masthead', '') == '1':
        return library.masthead_lists_ajax()

    return "Invalid request", 400

# YouTube's addresses for what has others here
for old, new in {
    '/view_all_playlists': '/my_playlists',
    '/my_watch_later_videos': '/playlist?list=WL',
    '/my_favorites': '/playlist?list=FL',
    '/my_liked_videos': '/playlist?list=LL',
}.items():
    app.add_url_rule(old, old.strip('/'), lambda new=new: redirect(new))

app.add_url_rule('/account', 'account_route', account.layout_account_page, methods=['GET'])
app.add_url_rule('/account', 'change_account_route', account.change_account, methods=['POST'])
app.add_url_rule('/account_advanced', 'account_advanced_route', account.advanced_page, methods=['GET'])

@app.post("/my_library")
def edit_library_route():
    return library.edit_library()

# What YouTube's page scripts call to change them
app.add_url_rule('/watch_actions_ajax', view_func=library.watch_actions_ajax, methods=['POST'])
app.add_url_rule('/addto_ajax', view_func=library.addto_ajax, methods=['POST'])
app.add_url_rule('/playlist_ajax', view_func=library.playlist_ajax, methods=['GET', 'POST'])
app.add_url_rule('/subscription_ajax', view_func=library.subscription_ajax, methods=['POST'])
app.add_url_rule('/comment_servlet', view_func=library.comment_servlet, methods=['POST'])

@app.get("/all_comments")
def all_comments_route():
    return watch.all_comments_page()

@app.get("/related_ajax")
def related_ajax_route():
    if request.args.get('action_more_related_videos', '') == '1':
        return watch.related_ajax()

    return "Invalid request", 400

@app.get("/watch_ajax")
def watch_ajax_route():
    if request.args.get('action_channel_videos', '') == '1':
        return watch.channel_videos_ajax()
    if request.args.get('action_get_comments', '') == '1':
        return watch.comments_ajax()
    if request.args.get('action_get_flag_video_component', '') == '1':
        return library.xml_response(1, error_message="Videos can't be reported from BackTube.")

    return "Invalid request", 400

@app.get("/insight_ajax")
def insight_ajax_route():
    if request.args.get('action_get_statistics_and_data', '') == '1':
        return watch.statistics_ajax()

    return "Invalid request", 400

@app.post("/video_info_ajax")
def playlist_video_info_ajax_route():
    return watch.playlist_video_info_ajax()

@app.get("/share_ajax")
def share_ajax_route():
    return share_pages.share_ajax()

@app.get("/html5_player_template")
def html5_player_template_route():
    use_layout(request.args.get('version', ''))  # an embedded player's
    return render_template(get_preferred_template('html5_player_template'))

@app.get("/get_video")
def get_video_route():
    return player.get_video()

@app.get("/get_video_info")
def get_video_info_route():
    return watch.get_video_info()

def _saved_media(filename):
    media_dir = os.path.join(config.cache_dir, 'media')
    # Platform MIME tables disagree on .m4a (audio/x-m4a, audio/m4a); use the standard type.
    mimetype = {'.m4a': 'audio/mp4', '.flv': flv.MIMETYPE}.get(os.path.splitext(filename)[1])
    return send_from_directory(media_dir, filename, mimetype=mimetype)


@app.get("/media/<path:filename>")
def media(filename):
    params = video_token.media_params(filename)
    if params is None:
        return player.forbidden()
    if live := player.live_media_response(filename):
        response = live
    else:
        response = _saved_media(filename)
    if response.status_code in (200, 206):
        request_info = (request.method, filename, request.headers.get('Range'))
        if video_token.enabled():
            counted = viewcount.count_signed_view(*request_info, params['pt'])
        else:
            counted = viewcount.count_view(*request_info, visitor.client_address())
        # A user's history has what they played, even if the view didn't count because someone
        # at the same address had just watched it.
        if counted or viewcount.should_count(*request_info) and user_accounts.current_user():
            recommendations.record_view(viewcount.video_id_for(filename))
    return response


@app.get("/schemas/<path:filename>")
def schemas(filename):
    return send_from_directory(
        os.path.join(app.root_path, 'static', 'schemas'),
        filename,
    )


@app.get("/site_assets/<path:filename>")
def site_assets(filename):
    return send_from_directory(
        os.path.join(app.root_path, 'static', 'site_assets'),
        filename,
    )


@app.route("/proxy/<path:url>", merge_slashes=False)
def proxy_route(url):
    return proxy_handler(base_route="/proxy/", use_cache=True)

@app.route("/proxy_nocache/<path:url>", merge_slashes=False)
def proxy_nocache_route(url):
    return proxy_handler(base_route="/proxy_nocache/", use_cache=False)

@app.route("/proxy_wa/<date>/<path:url>", merge_slashes=False)
def proxy_wa_route(date, url):
    return proxy_handler(
        base_route=f"/proxy_wa/{date}/",
        use_cache=True,
        archive_date=date,
    )

