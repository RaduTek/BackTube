(function () {
    function g(a) {
        throw a;
    }
    var h = undefined;
    var m = true;
    var n = null;
    var p = false;
    var q;
    var aa = aa || {};
    var s = this;
    function t(a) {
        a = a.split(".");
        var b = s;
        for (var c; (c = a.shift());) {
            if (b[c] != n) {
                b = b[c];
            } else {
                return n;
            }
        }
        return b;
    }
    function ba() {}
    function ca(a) {
        a.getInstance = function () {
            if (a.Le) {
                return a.Le;
            } else {
                return (a.Le = new a());
            }
        };
    }
    function da(a) {
        var b = typeof a;
        if (b == "object") {
            if (a) {
                if (a instanceof Array) {
                    return "array";
                }
                if (a instanceof Object) {
                    return b;
                }
                var c = Object.prototype.toString.call(a);
                if (c == "[object Window]") {
                    return "object";
                }
                if (
                    c == "[object Array]" ||
                    (typeof a.length == "number" &&
                        typeof a.splice != "undefined" &&
                        typeof a.propertyIsEnumerable != "undefined" &&
                        !a.propertyIsEnumerable("splice"))
                ) {
                    return "array";
                }
                if (
                    c == "[object Function]" ||
                    (typeof a.call != "undefined" &&
                        typeof a.propertyIsEnumerable != "undefined" &&
                        !a.propertyIsEnumerable("call"))
                ) {
                    return "function";
                }
            } else {
                return "null";
            }
        } else if (b == "function" && typeof a.call == "undefined") {
            return "object";
        }
        return b;
    }
    function ea(a) {
        return a !== h;
    }
    function fa(a) {
        return da(a) == "array";
    }
    function ga(a) {
        var b = da(a);
        return b == "array" || (b == "object" && typeof a.length == "number");
    }
    function ha(a) {
        return typeof a == "string";
    }
    function ia(a) {
        return typeof a == "number";
    }
    function ja(a) {
        return da(a) == "function";
    }
    function ka(a) {
        var b = typeof a;
        return (b == "object" && a != n) || b == "function";
    }
    function la(a) {
        return a[ma] || (a[ma] = ++na);
    }
    var ma = "closure_uid_" + ((Math.random() * 1000000000) >>> 0);
    var na = 0;
    function oa(a, b, c) {
        return a.call.apply(a.bind, arguments);
    }
    function pa(a, b, c) {
        if (!a) {
            g(Error());
        }
        if (arguments.length > 2) {
            var d = Array.prototype.slice.call(arguments, 2);
            return function () {
                var c = Array.prototype.slice.call(arguments);
                Array.prototype.unshift.apply(c, d);
                return a.apply(b, c);
            };
        }
        return function () {
            return a.apply(b, arguments);
        };
    }
    function u(a, b, c) {
        u = Function.prototype.bind && Function.prototype.bind.toString().indexOf("native code") != -1 ? oa : pa;
        return u.apply(n, arguments);
    }
    function qa(a, b) {
        var c = Array.prototype.slice.call(arguments, 1);
        return function () {
            var b = Array.prototype.slice.call(arguments);
            b.unshift.apply(b, c);
            return a.apply(this, b);
        };
    }
    var v =
        Date.now ||
        function () {
            return +new Date();
        };
    function w(a, b) {
        var c = a.split(".");
        var d = s;
        if (!(c[0] in d) && d.execScript) {
            d.execScript("var " + c[0]);
        }
        for (var e; c.length && (e = c.shift());) {
            if (!c.length && b !== h) {
                d[e] = b;
            } else {
                d = d[e] ? d[e] : (d[e] = {});
            }
        }
    }
    function x(a, b) {
        function c() {}
        c.prototype = b.prototype;
        a.P = b.prototype;
        a.prototype = new c();
    }
    Function.prototype.bind =
        Function.prototype.bind ||
        function (a, b) {
            if (arguments.length > 1) {
                var c = Array.prototype.slice.call(arguments, 1);
                c.unshift(this, a);
                return u.apply(n, c);
            }
            return u(this, a);
        };
    function ra(a) {
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, ra);
        } else {
            this.stack = Error().stack || "";
        }
        if (a) {
            this.message = String(a);
        }
    }
    x(ra, Error);
    ra.prototype.name = "CustomError";
    function sa(a, b) {
        for (var c = 1; c < arguments.length; c++) {
            var d = String(arguments[c]).replace(/\$/g, "$$$$");
            a = a.replace(/\%s/, d);
        }
        return a;
    }
    function ta(a) {
        return /^[\s\xa0]*$/.test(a);
    }
    function ua(a, b) {
        var c = String(a).toLowerCase();
        var d = String(b).toLowerCase();
        if (c < d) {
            return -1;
        } else if (c == d) {
            return 0;
        } else {
            return 1;
        }
    }
    function va(a) {
        return decodeURIComponent(a.replace(/\+/g, " "));
    }
    function wa(a) {
        if (!xa.test(a)) {
            return a;
        }
        if (a.indexOf("&") != -1) {
            a = a.replace(ya, "&amp;");
        }
        if (a.indexOf("<") != -1) {
            a = a.replace(za, "&lt;");
        }
        if (a.indexOf(">") != -1) {
            a = a.replace(Aa, "&gt;");
        }
        if (a.indexOf('"') != -1) {
            a = a.replace(Ba, "&quot;");
        }
        return a;
    }
    var ya = /&/g;
    var za = /</g;
    var Aa = />/g;
    var Ba = /\"/g;
    var xa = /[&<>\"]/;
    function Ca(a) {
        if (a.indexOf("&") != -1) {
            if ("document" in s) {
                return Da(a);
            } else {
                return Ea(a);
            }
        } else {
            return a;
        }
    }
    function Da(a) {
        var b = {
            "&amp;": "&",
            "&lt;": "<",
            "&gt;": ">",
            "&quot;": '"'
        };
        var c = document.createElement("div");
        return a.replace(Fa, function (a, e) {
            var f = b[a];
            if (f) {
                return f;
            }
            if (e.charAt(0) == "#") {
                var k = Number("0" + e.substr(1));
                if (!isNaN(k)) {
                    f = String.fromCharCode(k);
                }
            }
            if (!f) {
                c.innerHTML = a + " ";
                f = c.firstChild.nodeValue.slice(0, -1);
            }
            return (b[a] = f);
        });
    }
    function Ea(a) {
        return a.replace(/&([^;]+);/g, function (a, c) {
            switch (c) {
                case "amp":
                    return "&";
                case "lt":
                    return "<";
                case "gt":
                    return ">";
                case "quot":
                    return '"';
                default:
                    if (c.charAt(0) == "#") {
                        var d = Number("0" + c.substr(1));
                        if (!isNaN(d)) {
                            return String.fromCharCode(d);
                        }
                    }
                    return a;
            }
        });
    }
    var Fa = /&([^;\s<&]+);?/g;
    function Ga(a, b) {
        var c = ea(h) ? a.toFixed(h) : String(a);
        var d = c.indexOf(".");
        if (d == -1) {
            d = c.length;
        }
        d = Math.max(0, b - d);
        return Array(d + 1).join("0") + c;
    }
    function Ha(a, b) {
        for (
            var c = 0,
                d = String(a)
                    .replace(/^[\s\xa0]+|[\s\xa0]+$/g, "")
                    .split("."),
                e = String(b)
                    .replace(/^[\s\xa0]+|[\s\xa0]+$/g, "")
                    .split("."),
                f = Math.max(d.length, e.length),
                k = 0;
            c == 0 && k < f;
            k++
        ) {
            var l = d[k] || "";
            var r = e[k] || "";
            var A = RegExp("(\\d*)(\\D*)", "g");
            var I = RegExp("(\\d*)(\\D*)", "g");
            do {
                var O = A.exec(l) || ["", "", ""];
                var P = I.exec(r) || ["", "", ""];
                if (O[0].length == 0 && P[0].length == 0) {
                    break;
                }
                c =
                    ((O[1].length == 0 ? 0 : parseInt(O[1], 10)) < (P[1].length == 0 ? 0 : parseInt(P[1], 10))
                        ? -1
                        : (O[1].length == 0 ? 0 : parseInt(O[1], 10)) > (P[1].length == 0 ? 0 : parseInt(P[1], 10))
                          ? 1
                          : 0) ||
                    ((O[2].length == 0) < (P[2].length == 0) ? -1 : (O[2].length == 0) > (P[2].length == 0) ? 1 : 0) ||
                    (O[2] < P[2] ? -1 : O[2] > P[2] ? 1 : 0);
            } while (c == 0);
        }
        return c;
    }
    function Ia(a) {
        return String(a).replace(/\-([a-z])/g, function (a, c) {
            return c.toUpperCase();
        });
    }
    function Ka(a) {
        var b = ha(h) ? "undefined".replace(/([-()\[\]{}+?*.$\^|,:#<!\\])/g, "\\$1").replace(/\x08/g, "\\x08") : "\\s";
        return a.replace(RegExp("(^" + (b ? "|[" + b + "]+" : "") + ")([a-z])", "g"), function (a, b, e) {
            return b + e.toUpperCase();
        });
    }
    var La = Array.prototype;
    var Ma = La.indexOf
        ? function (a, b, c) {
              return La.indexOf.call(a, b, c);
          }
        : function (a, b, c) {
              c = c == n ? 0 : c < 0 ? Math.max(0, a.length + c) : c;
              if (ha(a)) {
                  if (!ha(b) || b.length != 1) {
                      return -1;
                  } else {
                      return a.indexOf(b, c);
                  }
              }
              for (; c < a.length; c++) {
                  if (c in a && a[c] === b) {
                      return c;
                  }
              }
              return -1;
          };
    var y = La.forEach
        ? function (a, b, c) {
              La.forEach.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = ha(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e) {
                      b.call(c, e[f], f, a);
                  }
              }
          };
    var Na = La.filter
        ? function (a, b, c) {
              return La.filter.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = [], f = 0, k = ha(a) ? a.split("") : a, l = 0; l < d; l++) {
                  if (l in k) {
                      var r = k[l];
                      if (b.call(c, r, l, a)) {
                          e[f++] = r;
                      }
                  }
              }
              return e;
          };
    var Oa = La.map
        ? function (a, b, c) {
              return La.map.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = Array(d), f = ha(a) ? a.split("") : a, k = 0; k < d; k++) {
                  if (k in f) {
                      e[k] = b.call(c, f[k], k, a);
                  }
              }
              return e;
          };
    var Pa = La.some
        ? function (a, b, c) {
              return La.some.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = ha(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e && b.call(c, e[f], f, a)) {
                      return m;
                  }
              }
              return p;
          };
    var Qa = La.every
        ? function (a, b, c) {
              return La.every.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = ha(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e && !b.call(c, e[f], f, a)) {
                      return p;
                  }
              }
              return m;
          };
    function Ra(a, b) {
        var c = Sa(a, b, h);
        if (c < 0) {
            return n;
        } else if (ha(a)) {
            return a.charAt(c);
        } else {
            return a[c];
        }
    }
    function Sa(a, b, c) {
        for (var d = a.length, e = ha(a) ? a.split("") : a, f = 0; f < d; f++) {
            if (f in e && b.call(c, e[f], f, a)) {
                return f;
            }
        }
        return -1;
    }
    function Ta(a, b) {
        return Ma(a, b) >= 0;
    }
    function Ua(a) {
        return a.length == 0;
    }
    function Va(a) {
        if (!fa(a)) {
            for (var b = a.length - 1; b >= 0; b--) {
                delete a[b];
            }
        }
        a.length = 0;
    }
    function Wa(a, b) {
        if (!Ta(a, b)) {
            a.push(b);
        }
    }
    function Ya(a, b) {
        var c = Ma(a, b);
        var d;
        if ((d = c >= 0)) {
            Za(a, c);
        }
        return d;
    }
    function Za(a, b) {
        return La.splice.call(a, b, 1).length == 1;
    }
    function $a(a, b) {
        var c = Sa(a, b, h);
        if (c >= 0) {
            Za(a, c);
        }
    }
    function ab(a) {
        return La.concat.apply(La, arguments);
    }
    function bb(a) {
        var b = a.length;
        if (b > 0) {
            var c = Array(b);
            for (var d = 0; d < b; d++) {
                c[d] = a[d];
            }
            return c;
        }
        return [];
    }
    function cb(a, b) {
        for (var c = 1; c < arguments.length; c++) {
            var d = arguments[c];
            var e;
            if (fa(d) || ((e = ga(d)) && Object.prototype.hasOwnProperty.call(d, "callee"))) {
                a.push.apply(a, d);
            } else if (e) {
                var f = a.length;
                for (var k = d.length, l = 0; l < k; l++) {
                    a[f + l] = d[l];
                }
            } else {
                a.push(d);
            }
        }
    }
    function db(a, b, c, d) {
        return La.splice.apply(a, eb(arguments, 1));
    }
    function eb(a, b, c) {
        if (arguments.length <= 2) {
            return La.slice.call(a, b);
        } else {
            return La.slice.call(a, b, c);
        }
    }
    function fb(a, b) {
        La.sort.call(a, b || gb);
    }
    function hb(a, b, c) {
        if (!ga(a) || !ga(b) || a.length != b.length) {
            return p;
        }
        var d = a.length;
        c = c || ib;
        for (var e = 0; e < d; e++) {
            if (!c(a[e], b[e])) {
                return p;
            }
        }
        return m;
    }
    function gb(a, b) {
        if (a > b) {
            return 1;
        } else if (a < b) {
            return -1;
        } else {
            return 0;
        }
    }
    function ib(a, b) {
        return a === b;
    }
    function jb(a, b) {
        for (var c in a) {
            b.call(h, a[c], c, a);
        }
    }
    function kb(a) {
        for (var b in a) {
            return a[b];
        }
    }
    function mb(a) {
        var b = [];
        var c = 0;
        var d;
        for (d in a) {
            b[c++] = a[d];
        }
        return b;
    }
    function nb(a) {
        var b = [];
        var c = 0;
        var d;
        for (d in a) {
            b[c++] = d;
        }
        return b;
    }
    function ob(a, b, c) {
        for (var d in a) {
            if (b.call(c, a[d], d, a)) {
                return d;
            }
        }
    }
    function pb(a, b) {
        var c = ob(a, b, h);
        return c && a[c];
    }
    function qb(a) {
        for (var b in a) {
            return p;
        }
        return m;
    }
    function rb(a) {
        var b = {};
        var c;
        for (c in a) {
            b[c] = a[c];
        }
        return b;
    }
    var sb = "constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");
    function tb(a, b) {
        var c;
        var d;
        for (var e = 1; e < arguments.length; e++) {
            d = arguments[e];
            for (c in d) {
                a[c] = d[c];
            }
            for (var f = 0; f < sb.length; f++) {
                c = sb[f];
                if (Object.prototype.hasOwnProperty.call(d, c)) {
                    a[c] = d[c];
                }
            }
        }
    }
    function ub(a) {
        if (a.dataset) {
            return a.dataset.loaded;
        } else {
            return a.getAttribute("data-" + vb());
        }
    }
    function wb(a) {
        if (document.querySelectorAll) {
            return document.querySelectorAll(a);
        }
        if (xb) {
            var b = document.createElement("style");
            var c = document.getElementsByTagName("head")[0];
            c.appendChild(b);
            window.__qsa = [];
            b.styleSheet.cssText = a + "{x:expression(__qsa.push(this))}";
            document.body.style.cssText += "";
            document.body.style.zoom = 1;
            c.removeChild(b);
            return window.__qsa.slice(0);
        }
        return [];
    }
    var xb = navigator.appName == "Microsoft Internet Explorer";
    function yb(a, b) {
        if (!(a in zb)) {
            zb[a] = [];
        }
        zb[a].push([b, h]);
    }
    function Ab(a, b) {
        if (a in zb) {
            var c = zb[a];
            var d = Array.prototype.slice.call(arguments, 1);
            for (var e = 0, f = c.length; e < f; e++) {
                if (c[e]) {
                    c[e][0].apply(c[e][1], d);
                }
            }
        }
    }
    function Bb(a) {
        if (a) {
            if (a in zb) {
                delete zb[a];
            }
        } else {
            zb = {};
        }
    }
    var zb = {};
    function Cb(a) {
        var b = 0;
        for (var c = 0, d = a.length; c < d; ++c) {
            b = b * 31 + a.charCodeAt(c);
            b %= 4294967296;
        }
        return b;
    }
    function vb() {
        return "loaded".replace(/([A-Z])/g, "-$1").toLowerCase();
    }
    function Db(a, b, c) {
        var d = "js-" + Cb(a);
        c = c || "";
        var e = document.getElementById(d);
        var f = e && ub(e);
        var e = e && !f;
        if (f) {
            if (b) {
                b();
            }
        } else {
            if (b) {
                yb(d, b);
            }
            if (!e) {
                var k = c ? wb("script." + c) : [];
                var l = Eb(a, d, c, function () {
                    if (!ub(l)) {
                        var a = l;
                        if (a.dataset) {
                            a.dataset.loaded = "true";
                        } else {
                            a.setAttribute("data-" + vb(), "true");
                        }
                        Fb(k);
                        Ab(d);
                        Bb(d);
                    }
                });
            }
        }
    }
    function Eb(a, b, c, d) {
        var e = document.createElement("script");
        e.id = b;
        e.className = c;
        e.onload = function () {
            setTimeout(d, 0);
        };
        e.onreadystatechange = function () {
            switch (e.readyState) {
                case "loaded":
                case "complete":
                    e.onload();
            }
        };
        e.src = a;
        a = document.getElementsByTagName("head")[0] || document.body;
        a.insertBefore(e, a.firstChild);
        return e;
    }
    function Gb(a) {
        if ((a = document.getElementById("js-" + Cb(a)))) {
            Fb([a]);
        }
    }
    function Fb(a) {
        for (var b = 0; b < a.length; b++) {
            Bb(a[b].id);
            a[b].parentNode.removeChild(a[b]);
        }
    }
    function Hb(a, b) {
        var c;
        c = a.indexOf("jsbin/");
        c = c >= 0 ? c + 6 : c;
        var d = a.indexOf("-vfl");
        var d = d >= 0 ? d : a.indexOf(".js");
        c = c >= 0 && d >= 0 ? a.substring(c, d).replace(Ib, "") : "";
        Db(a, b, c);
    }
    var Ib = /[^a-zA-Z0-9_-]/g;
    function Jb(a) {
        var b = "css-" + Cb(a);
        if (!document.getElementById(b)) {
            var c = document.createElement("link");
            c.id = b;
            c.rel = "stylesheet";
            c.href = a;
            a = document;
            (a.getElementsByTagName("head")[0] || a.body).appendChild(c);
        }
    }
    function Kb() {}
    Kb.prototype.D = p;
    Kb.prototype.dispose = function () {
        if (!this.D) {
            this.D = m;
            this.S();
        }
    };
    function Lb(a, b) {
        if (!a.da) {
            a.da = [];
        }
        a.da.push(u(b, h));
    }
    Kb.prototype.S = function () {
        if (this.da) {
            while (this.da.length) {
                this.da.shift()();
            }
        }
    };
    function Mb(a) {
        if (a && typeof a.dispose == "function") {
            a.dispose();
        }
    }
    function Nb() {
        this.b = [];
        this.ja = {};
    }
    x(Nb, Kb);
    q = Nb.prototype;
    q.Vd = 1;
    q.nc = 0;
    q.Z = function (a, b, c) {
        var d = this.ja[a];
        if (!d) {
            d = this.ja[a] = [];
        }
        var e = this.Vd;
        this.b[e] = a;
        this.b[e + 1] = b;
        this.b[e + 2] = c;
        this.Vd = e + 3;
        d.push(e);
        return e;
    };
    q.Ja = function (a, b, c) {
        if ((a = this.ja[a])) {
            var d = this.b;
            if (
                (a = Ra(a, function (a) {
                    return d[a + 1] == b && d[a + 2] == c;
                }))
            ) {
                return this.mc(a);
            }
        }
        return p;
    };
    q.mc = function (a) {
        if (this.nc != 0) {
            if (!this.e) {
                this.e = [];
            }
            this.e.push(a);
            return p;
        }
        var b = this.b[a];
        if (b) {
            var c = this.ja[b];
            if (c) {
                Ya(c, a);
            }
            delete this.b[a];
            delete this.b[a + 1];
            delete this.b[a + 2];
        }
        return !!b;
    };
    q.K = function (a, b) {
        var c = this.ja[a];
        if (c) {
            this.nc++;
            var d = eb(arguments, 1);
            for (var e = 0, f = c.length; e < f; e++) {
                var k = c[e];
                this.b[k + 1].apply(this.b[k + 2], d);
            }
            this.nc--;
            if (this.e && this.nc == 0) {
                while ((c = this.e.pop())) {
                    this.mc(c);
                }
            }
            return e != 0;
        }
        return p;
    };
    q.clear = function (a) {
        if (a) {
            var b = this.ja[a];
            if (b) {
                y(b, this.mc, this);
                delete this.ja[a];
            }
        } else {
            this.b.length = 0;
            this.ja = {};
        }
    };
    q.kb = function (a) {
        if (a) {
            var b = this.ja[a];
            if (b) {
                return b.length;
            } else {
                return 0;
            }
        }
        a = 0;
        for (b in this.ja) {
            a += this.kb(b);
        }
        return a;
    };
    q.S = function () {
        Nb.P.S.call(this);
        delete this.b;
        delete this.ja;
        delete this.e;
    };
    var Ob = (window.yt && window.yt.config_) || {};
    w("yt.config_", Ob);
    var Pb = (window.yt && window.yt.tokens_) || {};
    w("yt.tokens_", Pb);
    var Qb = (window.yt && window.yt.globals_) || {};
    w("yt.globals_", Qb);
    var Rb = (window.yt && window.yt.msgs_) || {};
    w("yt.msgs_", Rb);
    var Sb = (window.yt && window.yt.timeouts_) || [];
    w("yt.timeouts_", Sb);
    var Tb = (window.yt && window.yt.intervals_) || [];
    w("yt.intervals_", Tb);
    function Ub(a) {
        Vb(Ob, arguments);
    }
    function z(a, b) {
        if (a in Ob) {
            return Ob[a];
        } else {
            return b;
        }
    }
    function Wb(a) {
        Vb(Pb, arguments);
    }
    function B(a) {
        if (a in Pb) {
            return Pb[a];
        } else {
            return h;
        }
    }
    function C(a, b) {
        var c = window.setTimeout(a, b);
        Sb.push(c);
        return c;
    }
    function Xb(a, b) {
        var c = window.setInterval(a, b);
        Tb.push(c);
        return c;
    }
    function Yb(a) {
        window.clearTimeout(a);
    }
    function Zb(a) {
        Vb(Rb, arguments);
    }
    function $b(a, b, c) {
        var d = b || {};
        if ((a = a in Rb ? Rb[a] : c)) {
            for (var e in d) {
                a = a.replace(RegExp("\\$" + e, "gi"), function () {
                    return d[e];
                });
            }
        }
        return a;
    }
    function ac(a, b) {
        var c =
            z("I18N_PLURAL_RULES") ||
            function (a) {
                if (a == 1) {
                    return "one";
                } else {
                    return "other";
                }
            };
        if ((c = a["case" + b] || a[c(b)])) {
            return c.replace("#", b.toString());
        } else {
            return b + "";
        }
    }
    function Vb(a, b) {
        if (b.length > 1) {
            var c = b[0];
            a[c] = b[1];
        } else {
            var d = b[0];
            for (c in d) {
                a[c] = d[c];
            }
        }
    }
    var bc = navigator.appName == "Microsoft Internet Explorer";
    var cc = t("yt.pubsub.instance_") || new Nb();
    Nb.prototype.subscribe = Nb.prototype.Z;
    Nb.prototype.unsubscribeByKey = Nb.prototype.mc;
    Nb.prototype.publish = Nb.prototype.K;
    Nb.prototype.clear = Nb.prototype.clear;
    w("yt.pubsub.instance_", cc);
    function D(a, b, c) {
        var d = t("yt.pubsub.instance_");
        if (d) {
            return d.subscribe(
                a,
                function () {
                    var a = arguments;
                    C(function () {
                        b.apply(c || s, a);
                    }, 0);
                },
                c
            );
        } else {
            return 0;
        }
    }
    function dc(a) {
        var b = t("yt.pubsub.instance_");
        if (b) {
            if (typeof a == "number") {
                a = [a];
            } else if (typeof a == "string") {
                a = [parseInt(a, 10)];
            }
            y(a, function (a) {
                b.unsubscribeByKey(a);
            });
        }
    }
    function E(a, b) {
        var c = t("yt.pubsub.instance_");
        if (c) {
            return c.publish.apply(c, arguments);
        } else {
            return p;
        }
    }
    function ec(a, b) {
        this.x = ea(a) ? a : 0;
        this.y = ea(b) ? b : 0;
    }
    q = ec.prototype;
    q.M = function () {
        return new ec(this.x, this.y);
    };
    function fc(a, b) {
        return new ec(a.x - b.x, a.y - b.y);
    }
    q.ceil = function () {
        this.x = Math.ceil(this.x);
        this.y = Math.ceil(this.y);
        return this;
    };
    q.floor = function () {
        this.x = Math.floor(this.x);
        this.y = Math.floor(this.y);
        return this;
    };
    q.round = function () {
        this.x = Math.round(this.x);
        this.y = Math.round(this.y);
        return this;
    };
    q.scale = function (a, b) {
        var c = ia(b) ? b : a;
        this.x *= a;
        this.y *= c;
        return this;
    };
    function gc(a, b) {
        this.width = a;
        this.height = b;
    }
    q = gc.prototype;
    q.M = function () {
        return new gc(this.width, this.height);
    };
    q.ceil = function () {
        this.width = Math.ceil(this.width);
        this.height = Math.ceil(this.height);
        return this;
    };
    q.floor = function () {
        this.width = Math.floor(this.width);
        this.height = Math.floor(this.height);
        return this;
    };
    q.round = function () {
        this.width = Math.round(this.width);
        this.height = Math.round(this.height);
        return this;
    };
    q.scale = function (a, b) {
        var c = ia(b) ? b : a;
        this.width *= a;
        this.height *= c;
        return this;
    };
    var hc;
    var ic;
    var jc;
    var kc;
    var lc;
    var mc;
    function nc() {
        if (s.navigator) {
            return s.navigator.userAgent;
        } else {
            return n;
        }
    }
    function oc() {
        return s.navigator;
    }
    kc = jc = ic = hc = p;
    var pc;
    if ((pc = nc())) {
        var qc = oc();
        hc = pc.indexOf("Opera") == 0;
        ic = !hc && pc.indexOf("MSIE") != -1;
        jc = !hc && pc.indexOf("WebKit") != -1;
        kc = !hc && !jc && qc.product == "Gecko";
    }
    var rc = hc;
    var F = ic;
    var sc = kc;
    var tc = jc;
    var uc = oc();
    var vc = (uc && uc.platform) || "";
    lc = vc.indexOf("Mac") != -1;
    mc = vc.indexOf("Win") != -1;
    var wc = !!oc() && (oc().appVersion || "").indexOf("X11") != -1;
    function xc() {
        var a = s.document;
        if (a) {
            return a.documentMode;
        } else {
            return h;
        }
    }
    var yc;
    t: {
        var zc = "";
        var Ac;
        if (rc && s.opera) {
            var Bc = s.opera.version;
            var zc = typeof Bc == "function" ? Bc() : Bc;
        } else {
            if (sc) {
                Ac = /rv\:([^\);]+)(\)|;)/;
            } else if (F) {
                Ac = /MSIE\s+([^\);]+)(\)|;)/;
            } else if (tc) {
                Ac = /WebKit\/(\S+)/;
            }
            if (Ac) {
                var Cc = Ac.exec(nc());
                var zc = Cc ? Cc[1] : "";
            }
        }
        if (F) {
            var Dc = xc();
            if (Dc > parseFloat(zc)) {
                yc = String(Dc);
                break t;
            }
        }
        yc = zc;
    }
    var Ec = yc;
    var Fc = {};
    function Gc(a) {
        return Fc[a] || (Fc[a] = Ha(Ec, a) >= 0);
    }
    function Hc(a) {
        return F && Ic >= a;
    }
    var Jc = s.document;
    var Ic = !Jc || !F ? h : xc() || (Jc.compatMode == "CSS1Compat" ? parseInt(Ec, 10) : 5);
    var Kc;
    var Lc = !F || Hc(9);
    var Mc = (!sc && !F) || (F && Hc(9)) || (sc && Gc("1.9.1"));
    var Nc = F && !Gc("9");
    var Oc = F || rc || tc;
    function Pc(a) {
        a = a.className;
        return (ha(a) && a.match(/\S+/g)) || [];
    }
    function G(a, b) {
        var c = Pc(a);
        var d = eb(arguments, 1);
        var e = c.length + d.length;
        Qc(c, d);
        a.className = c.join(" ");
        return c.length == e;
    }
    function H(a, b) {
        var c = Pc(a);
        var d = eb(arguments, 1);
        var c = Rc(c, d);
        a.className = c.join(" ");
    }
    function Qc(a, b) {
        for (var c = 0; c < b.length; c++) {
            if (!Ta(a, b[c])) {
                a.push(b[c]);
            }
        }
    }
    function Rc(a, b) {
        return Na(a, function (a) {
            return !Ta(b, a);
        });
    }
    function Sc(a, b, c) {
        for (var d = Pc(a), e = p, f = 0; f < d.length; f++) {
            if (d[f] == b) {
                db(d, f--, 1);
                e = m;
            }
        }
        if (e) {
            d.push(c);
            a.className = d.join(" ");
        }
    }
    function Tc(a, b, c) {
        var d = Pc(a);
        if (ha(b)) {
            Ya(d, b);
        } else if (fa(b)) {
            d = Rc(d, b);
        }
        if (ha(c) && !Ta(d, c)) {
            d.push(c);
        } else if (fa(c)) {
            Qc(d, c);
        }
        a.className = d.join(" ");
    }
    function J(a, b) {
        return Ta(Pc(a), b);
    }
    function Uc(a, b, c) {
        if (c) {
            G(a, b);
        } else {
            H(a, b);
        }
    }
    function Vc(a, b) {
        var c = !J(a, b);
        Uc(a, b, c);
        return c;
    }
    function Wc(a) {
        if (a) {
            return new Xc(Yc(a));
        } else {
            return Kc || (Kc = new Xc());
        }
    }
    function K(a) {
        if (ha(a)) {
            return document.getElementById(a);
        } else {
            return a;
        }
    }
    function L(a, b) {
        var c = b || document;
        if (c.querySelectorAll && c.querySelector) {
            return c.querySelectorAll("." + a);
        } else if (c.getElementsByClassName) {
            return c.getElementsByClassName(a);
        } else {
            return Zc("*", a, b);
        }
    }
    function M(a, b) {
        var c = b || document;
        var d = n;
        return (d = c.querySelectorAll && c.querySelector ? c.querySelector("." + a) : L(a, b)[0]) || n;
    }
    function Zc(a, b, c) {
        var d = document;
        c = c || d;
        a = a && a != "*" ? a.toUpperCase() : "";
        if (c.querySelectorAll && c.querySelector && (a || b)) {
            return c.querySelectorAll(a + (b ? "." + b : ""));
        }
        if (b && c.getElementsByClassName) {
            c = c.getElementsByClassName(b);
            if (a) {
                var d = {};
                var e = 0;
                for (var f = 0, k; (k = c[f]); f++) {
                    if (a == k.nodeName) {
                        d[e++] = k;
                    }
                }
                d.length = e;
                return d;
            }
            return c;
        }
        c = c.getElementsByTagName(a || "*");
        if (b) {
            d = {};
            for (f = e = 0; (k = c[f]); f++) {
                a = k.className;
                if (typeof a.split == "function" && Ta(a.split(/\s+/), b)) {
                    d[e++] = k;
                }
            }
            d.length = e;
            return d;
        }
        return c;
    }
    function $c(a, b) {
        jb(b, function (b, d) {
            if (d == "style") {
                a.style.cssText = b;
            } else if (d == "class") {
                a.className = b;
            } else if (d == "for") {
                a.htmlFor = b;
            } else if (d in ad) {
                a.setAttribute(ad[d], b);
            } else if (d.lastIndexOf("aria-", 0) == 0 || d.lastIndexOf("data-", 0) == 0) {
                a.setAttribute(d, b);
            } else {
                a[d] = b;
            }
        });
    }
    var ad = {
        cellpadding: "cellPadding",
        cellspacing: "cellSpacing",
        colspan: "colSpan",
        frameborder: "frameBorder",
        height: "height",
        maxlength: "maxLength",
        role: "role",
        rowspan: "rowSpan",
        type: "type",
        usemap: "useMap",
        valign: "vAlign",
        width: "width"
    };
    function bd(a) {
        a = a.document;
        a = cd(a) ? a.documentElement : a.body;
        return new gc(a.clientWidth, a.clientHeight);
    }
    function dd(a) {
        var b = !tc && cd(a) ? a.documentElement : a.body;
        a = a.parentWindow || a.defaultView;
        if (F && Gc("10") && a.pageYOffset != b.scrollTop) {
            return new ec(b.scrollLeft, b.scrollTop);
        } else {
            return new ec(a.pageXOffset || b.scrollLeft, a.pageYOffset || b.scrollTop);
        }
    }
    function ed(a, b, c) {
        return fd(document, arguments);
    }
    function fd(a, b) {
        var c = b[0];
        var d = b[1];
        if (!Lc && d && (d.name || d.type)) {
            c = ["<", c];
            if (d.name) {
                c.push(' name="', wa(d.name), '"');
            }
            if (d.type) {
                c.push(' type="', wa(d.type), '"');
                var e = {};
                tb(e, d);
                delete e.type;
                d = e;
            }
            c.push(">");
            c = c.join("");
        }
        c = a.createElement(c);
        if (d) {
            if (ha(d)) {
                c.className = d;
            } else if (fa(d)) {
                G.apply(n, [c].concat(d));
            } else {
                $c(c, d);
            }
        }
        if (b.length > 2) {
            gd(a, c, b, 2);
        }
        return c;
    }
    function gd(a, b, c, d) {
        function e(c) {
            if (c) {
                b.appendChild(ha(c) ? a.createTextNode(c) : c);
            }
        }
        for (; d < c.length; d++) {
            var f = c[d];
            if (ga(f) && (!ka(f) || !(f.nodeType > 0))) {
                y(hd(f) ? bb(f) : f, e);
            } else {
                e(f);
            }
        }
    }
    function id(a) {
        var b = document;
        var c = b.createElement("div");
        if (F) {
            c.innerHTML = "<br>" + a;
            c.removeChild(c.firstChild);
        } else {
            c.innerHTML = a;
        }
        if (c.childNodes.length == 1) {
            return c.removeChild(c.firstChild);
        }
        for (a = b.createDocumentFragment(); c.firstChild;) {
            a.appendChild(c.firstChild);
        }
        return a;
    }
    function cd(a) {
        return a.compatMode == "CSS1Compat";
    }
    function jd(a, b) {
        gd(Yc(a), a, arguments, 1);
    }
    function kd(a) {
        for (var b; (b = a.firstChild);) {
            a.removeChild(b);
        }
    }
    function ld(a, b) {
        a.insertBefore(b, a.childNodes[0] || n);
    }
    function md(a) {
        if (a && a.parentNode) {
            return a.parentNode.removeChild(a);
        } else {
            return n;
        }
    }
    function nd(a) {
        if (Mc && a.children != h) {
            return a.children;
        } else {
            return Na(a.childNodes, function (a) {
                return a.nodeType == 1;
            });
        }
    }
    function od(a) {
        if (a.firstElementChild != h) {
            return a.firstElementChild;
        } else {
            return pd(a.firstChild, m);
        }
    }
    function pd(a, b) {
        while (a && a.nodeType != 1) {
            a = b ? a.nextSibling : a.previousSibling;
        }
        return a;
    }
    function qd(a) {
        if (!a) {
            return n;
        }
        if (a.firstChild) {
            return a.firstChild;
        }
        while (a && !a.nextSibling) {
            a = a.parentNode;
        }
        if (a) {
            return a.nextSibling;
        } else {
            return n;
        }
    }
    function rd(a) {
        if (!a) {
            return n;
        }
        if (!a.previousSibling) {
            return a.parentNode;
        }
        for (a = a.previousSibling; a && a.lastChild;) {
            a = a.lastChild;
        }
        return a;
    }
    function sd(a, b) {
        if (a.contains && b.nodeType == 1) {
            return a == b || a.contains(b);
        }
        if (typeof a.compareDocumentPosition != "undefined") {
            return a == b || Boolean(a.compareDocumentPosition(b) & 16);
        }
        while (b && a != b) {
            b = b.parentNode;
        }
        return b == a;
    }
    function Yc(a) {
        if (a.nodeType == 9) {
            return a;
        } else {
            return a.ownerDocument || a.document;
        }
    }
    function td(a, b) {
        if ("textContent" in a) {
            a.textContent = b;
        } else if (a.firstChild && a.firstChild.nodeType == 3) {
            while (a.lastChild != a.firstChild) {
                a.removeChild(a.lastChild);
            }
            a.firstChild.data = b;
        } else {
            kd(a);
            a.appendChild(Yc(a).createTextNode(String(b)));
        }
    }
    function ud(a, b) {
        var c = [];
        if (vd(a, b, c, m)) {
            return c[0];
        } else {
            return h;
        }
    }
    function vd(a, b, c, d) {
        if (a != n) {
            for (a = a.firstChild; a;) {
                if ((b(a) && (c.push(a), d)) || vd(a, b, c, d)) {
                    return m;
                }
                a = a.nextSibling;
            }
        }
        return p;
    }
    var wd = {
        SCRIPT: 1,
        STYLE: 1,
        HEAD: 1,
        IFRAME: 1,
        OBJECT: 1
    };
    var xd = {
        IMG: " ",
        BR: "\n"
    };
    function yd(a) {
        if (Nc && "innerText" in a) {
            a = a.innerText.replace(/(\r\n|\r|\n)/g, "\n");
        } else {
            var b = [];
            zd(a, b, m);
            a = b.join("");
        }
        a = a.replace(/ \xAD /g, " ").replace(/\xAD/g, "");
        a = a.replace(/\u200B/g, "");
        if (!Nc) {
            a = a.replace(/ +/g, " ");
        }
        if (a != " ") {
            a = a.replace(/^\s*/, "");
        }
        return a;
    }
    function zd(a, b, c) {
        if (!(a.nodeName in wd)) {
            if (a.nodeType == 3) {
                if (c) {
                    b.push(String(a.nodeValue).replace(/(\r\n|\r|\n)/g, ""));
                } else {
                    b.push(a.nodeValue);
                }
            } else if (a.nodeName in xd) {
                b.push(xd[a.nodeName]);
            } else {
                for (a = a.firstChild; a;) {
                    zd(a, b, c);
                    a = a.nextSibling;
                }
            }
        }
    }
    function hd(a) {
        if (a && typeof a.length == "number") {
            if (ka(a)) {
                return typeof a.item == "function" || typeof a.item == "string";
            }
            if (ja(a)) {
                return typeof a.item == "function";
            }
        }
        return p;
    }
    function Ad(a, b, c) {
        if (!b && !c) {
            return n;
        }
        var d = b ? b.toUpperCase() : n;
        return Bd(
            a,
            function (a) {
                return (!d || a.nodeName == d) && (!c || J(a, c));
            },
            m
        );
    }
    function N(a, b) {
        return Ad(a, n, b);
    }
    function Bd(a, b, c, d) {
        if (!c) {
            a = a.parentNode;
        }
        c = d == n;
        for (var e = 0; a && (c || e <= d);) {
            if (b(a)) {
                return a;
            }
            a = a.parentNode;
            e++;
        }
        return n;
    }
    function Xc(a) {
        this.b = a || s.document || document;
    }
    Xc.prototype.e = function (a, b, c) {
        return fd(this.b, arguments);
    };
    Xc.prototype.createElement = function (a) {
        return this.b.createElement(a);
    };
    function Cd(a) {
        return cd(a.b);
    }
    function Dd(a) {
        return dd(a.b);
    }
    Xc.prototype.appendChild = function (a, b) {
        a.appendChild(b);
    };
    Xc.prototype.contains = sd;
    var Ed = "StopIteration" in s ? s.StopIteration : Error("StopIteration");
    function Fd() {}
    Fd.prototype.b = function () {
        g(Ed);
    };
    Fd.prototype.gb = function () {
        return this;
    };
    function Gd(a) {
        if (a instanceof Fd) {
            return a;
        }
        if (typeof a.gb == "function") {
            return a.gb(p);
        }
        if (ga(a)) {
            var b = 0;
            var c = new Fd();
            c.b = function () {
                while (true) {
                    if (b >= a.length) {
                        g(Ed);
                    }
                    if (b in a) {
                        return a[b++];
                    }
                    b++;
                }
            };
            return c;
        }
        g(Error("Not implemented"));
    }
    function Hd(a, b) {
        if (ga(a)) {
            try {
                y(a, b, h);
            } catch (c) {
                if (c !== Ed) {
                    g(c);
                }
            }
        } else {
            a = Gd(a);
            try {
                while (true) {
                    b.call(h, a.b(), h, a);
                }
            } catch (d) {
                if (d !== Ed) {
                    g(d);
                }
            }
        }
    }
    function Id(a) {
        if (ga(a)) {
            return bb(a);
        }
        a = Gd(a);
        var b = [];
        Hd(a, function (a) {
            b.push(a);
        });
        return b;
    }
    function Jd(a) {
        if (typeof a.ya == "function") {
            return a.ya();
        }
        if (ha(a)) {
            return a.split("");
        }
        if (ga(a)) {
            var b = [];
            for (var c = a.length, d = 0; d < c; d++) {
                b.push(a[d]);
            }
            return b;
        }
        return mb(a);
    }
    function Kd(a, b, c) {
        if (typeof a.forEach == "function") {
            a.forEach(b, c);
        } else if (ga(a) || ha(a)) {
            y(a, b, c);
        } else {
            var d;
            if (typeof a.Ka == "function") {
                d = a.Ka();
            } else if (typeof a.ya != "function") {
                if (ga(a) || ha(a)) {
                    d = [];
                    for (var e = a.length, f = 0; f < e; f++) {
                        d.push(f);
                    }
                } else {
                    d = nb(a);
                }
            } else {
                d = h;
            }
            var e = Jd(a);
            for (var f = e.length, k = 0; k < f; k++) {
                b.call(c, e[k], d && d[k], a);
            }
        }
    }
    function Ld(a, b) {
        this.e = {};
        this.b = [];
        var c = arguments.length;
        if (c > 1) {
            if (c % 2) {
                g(Error("Uneven number of arguments"));
            }
            for (var d = 0; d < c; d += 2) {
                this.set(arguments[d], arguments[d + 1]);
            }
        } else if (a) {
            if (a instanceof Ld) {
                c = a.Ka();
                d = a.ya();
            } else {
                c = nb(a);
                d = mb(a);
            }
            for (var e = 0; e < c.length; e++) {
                this.set(c[e], d[e]);
            }
        }
    }
    q = Ld.prototype;
    q.J = 0;
    q.Pb = 0;
    q.kb = function () {
        return this.J;
    };
    q.ya = function () {
        Md(this);
        var a = [];
        for (var b = 0; b < this.b.length; b++) {
            a.push(this.e[this.b[b]]);
        }
        return a;
    };
    q.Ka = function () {
        Md(this);
        return this.b.concat();
    };
    q.clear = function () {
        this.e = {};
        this.Pb = this.J = this.b.length = 0;
    };
    q.remove = function (a) {
        if (Nd(this.e, a)) {
            delete this.e[a];
            this.J--;
            this.Pb++;
            if (this.b.length > this.J * 2) {
                Md(this);
            }
            return m;
        } else {
            return p;
        }
    };
    function Md(a) {
        if (a.J != a.b.length) {
            for (var b = 0, c = 0; b < a.b.length;) {
                var d = a.b[b];
                if (Nd(a.e, d)) {
                    a.b[c++] = d;
                }
                b++;
            }
            a.b.length = c;
        }
        if (a.J != a.b.length) {
            var e = {};
            var c = (b = 0);
            for (; b < a.b.length;) {
                d = a.b[b];
                if (!Nd(e, d)) {
                    a.b[c++] = d;
                    e[d] = 1;
                }
                b++;
            }
            a.b.length = c;
        }
    }
    q.get = function (a, b) {
        if (Nd(this.e, a)) {
            return this.e[a];
        } else {
            return b;
        }
    };
    q.set = function (a, b) {
        if (!Nd(this.e, a)) {
            this.J++;
            this.b.push(a);
            this.Pb++;
        }
        this.e[a] = b;
    };
    q.M = function () {
        return new Ld(this);
    };
    q.gb = function (a) {
        Md(this);
        var b = 0;
        var c = this.b;
        var d = this.e;
        var e = this.Pb;
        var f = this;
        var k = new Fd();
        k.b = function () {
            while (true) {
                if (e != f.Pb) {
                    g(Error("The map has changed since the iterator was created"));
                }
                if (b >= c.length) {
                    g(Ed);
                }
                var k = c[b++];
                if (a) {
                    return k;
                } else {
                    return d[k];
                }
            }
        };
        return k;
    };
    function Nd(a, b) {
        return Object.prototype.hasOwnProperty.call(a, b);
    }
    function Od(a) {
        var b = [];
        Pd(a, b, Qd);
        return b.join("&");
    }
    function Pd(a, b, c) {
        for (var d = a.elements, e, f = 0; (e = d[f]); f++) {
            if (e.form == a && !e.disabled && e.tagName.toLowerCase() != "fieldset") {
                var k = e.name;
                switch (e.type.toLowerCase()) {
                    case "file":
                    case "submit":
                    case "reset":
                    case "button":
                        break;
                    case "select-multiple":
                        e = Rd(e);
                        if (e != n) {
                            for (var l, r = 0; (l = e[r]); r++) {
                                c(b, k, l);
                            }
                        }
                        break;
                    default:
                        l = Rd(e);
                        if (l != n) {
                            c(b, k, l);
                        }
                }
            }
        }
        d = a.getElementsByTagName("input");
        for (f = 0; (e = d[f]); f++) {
            if (e.form == a && e.type.toLowerCase() == "image") {
                k = e.name;
                c(b, k, e.value);
                c(b, k + ".x", "0");
                c(b, k + ".y", "0");
            }
        }
    }
    function Sd(a, b, c) {
        var d = a.get(b);
        if (!d) {
            d = [];
            a.set(b, d);
        }
        d.push(c);
    }
    function Qd(a, b, c) {
        a.push(encodeURIComponent(b) + "=" + encodeURIComponent(c));
    }
    function Rd(a) {
        var b = a.type;
        if (!ea(b)) {
            return n;
        }
        switch (b.toLowerCase()) {
            case "checkbox":
            case "radio":
                if (a.checked) {
                    return a.value;
                } else {
                    return n;
                }
            case "select-one":
                b = a.selectedIndex;
                if (b >= 0) {
                    return a.options[b].value;
                } else {
                    return n;
                }
            case "select-multiple":
                var b = [];
                for (var c, d = 0; (c = a.options[d]); d++) {
                    if (c.selected) {
                        b.push(c.value);
                    }
                }
                if (b.length) {
                    return b;
                } else {
                    return n;
                }
            default:
                if (ea(a.value)) {
                    return a.value;
                } else {
                    return n;
                }
        }
    }
    function Td(a) {
        a = String(a);
        if (
            /^\s*$/.test(a)
                ? 0
                : /^[\],:{}\s\u2028\u2029]*$/.test(
                      a
                          .replace(/\\["\\\/bfnrtu]/g, "@")
                          .replace(
                              /"[^"\\\n\r\u2028\u2029\x00-\x08\x0a-\x1f]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g,
                              "]"
                          )
                          .replace(/(?:^|:|,)(?:[\s\u2028\u2029]*\[)+/g, "")
                  )
        ) {
            try {
                return eval("(" + a + ")");
            } catch (b) {}
        }
        g(Error("Invalid JSON string: " + a));
    }
    function Ud(a) {
        return eval("(" + a + ")");
    }
    function Vd(a) {
        return Wd(new Xd(h), a);
    }
    function Xd(a) {
        this.b = a;
    }
    function Wd(a, b) {
        var c = [];
        Yd(a, b, c);
        return c.join("");
    }
    function Yd(a, b, c) {
        switch (typeof b) {
            case "string":
                Zd(b, c);
                break;
            case "number":
                c.push(isFinite(b) && !isNaN(b) ? b : "null");
                break;
            case "boolean":
                c.push(b);
                break;
            case "undefined":
                c.push("null");
                break;
            case "object":
                if (b == n) {
                    c.push("null");
                    break;
                }
                if (fa(b)) {
                    var d = b.length;
                    c.push("[");
                    var e = "";
                    for (var f = 0; f < d; f++) {
                        c.push(e);
                        e = b[f];
                        Yd(a, a.b ? a.b.call(b, String(f), e) : e, c);
                        e = ",";
                    }
                    c.push("]");
                    break;
                }
                c.push("{");
                d = "";
                for (f in b) {
                    if (Object.prototype.hasOwnProperty.call(b, f)) {
                        e = b[f];
                        if (typeof e != "function") {
                            c.push(d);
                            Zd(f, c);
                            c.push(":");
                            Yd(a, a.b ? a.b.call(b, f, e) : e, c);
                            d = ",";
                        }
                    }
                }
                c.push("}");
                break;
            case "function":
                break;
            default:
                g(Error("Unknown type: " + typeof b));
        }
    }
    var $d = {
        '"': '\\"',
        "\\": "\\\\",
        "/": "\\/",
        "\b": "\\b",
        "\f": "\\f",
        "\n": "\\n",
        "\r": "\\r",
        "\t": "\\t",
        "": "\\u000b"
    };
    var ae = /\uffff/.test("￿") ? /[\\\"\x00-\x1f\x7f-\uffff]/g : /[\\\"\x00-\x1f\x7f-\xff]/g;
    function Zd(a, b) {
        b.push(
            '"',
            a.replace(ae, function (a) {
                if (a in $d) {
                    return $d[a];
                }
                var b = a.charCodeAt(0);
                var e = "\\u";
                if (b < 16) {
                    e += "000";
                } else if (b < 256) {
                    e += "00";
                } else if (b < 4096) {
                    e += "0";
                }
                return ($d[a] = e + b.toString(16));
            }),
            '"'
        );
    }
    function be() {
        this.b = v();
    }
    new be();
    be.prototype.set = function (a) {
        this.b = a;
    };
    be.prototype.get = function () {
        return this.b;
    };
    function ce() {}
    function de(a, b, c, d, e, f, k) {
        var l = "";
        if (a) {
            l += a + ":";
        }
        if (c) {
            l += "//";
            if (b) {
                l += b + "@";
            }
            l += c;
            if (d) {
                l += ":" + d;
            }
        }
        if (e) {
            l += e;
        }
        if (f) {
            l += "?" + f;
        }
        if (k) {
            l += "#" + k;
        }
        return l;
    }
    var ee = RegExp(
        "^(?:([^:/?#.]+):)?(?://(?:([^/?#]*)@)?([^/#?]*?)(?::([0-9]+))?(?=[/#?]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#(.*))?$"
    );
    function fe(a) {
        if (ge) {
            ge = p;
            var b = s.location;
            if (b) {
                var c = b.href;
                if (c && (c = he(c)) && c != b.hostname) {
                    ge = m;
                    g(Error());
                }
            }
        }
        return a.match(ee);
    }
    var ge = tc;
    function he(a) {
        return (a = fe(a)[3] || n) && decodeURIComponent(a);
    }
    function ie() {
        var a = fe(document.location.href);
        return de(a[1], a[2], a[3], a[4]);
    }
    function je(a) {
        a = fe(a);
        return de(n, n, n, n, a[5], a[6], a[7]);
    }
    function ke(a) {
        var b = a.indexOf("#");
        if (b < 0) {
            return a;
        } else {
            return a.substr(0, b);
        }
    }
    function le(a) {
        if (a[1]) {
            var b = a[0];
            var c = b.indexOf("#");
            if (c >= 0) {
                a.push(b.substr(c));
                a[0] = b = b.substr(0, c);
            }
            c = b.indexOf("?");
            if (c < 0) {
                a[1] = "?";
            } else if (c == b.length - 1) {
                a[1] = h;
            }
        }
        return a.join("");
    }
    function me(a, b, c) {
        if (fa(b)) {
            for (var d = 0; d < b.length; d++) {
                me(a, String(b[d]), c);
            }
        } else if (b != n) {
            c.push("&", a, b === "" ? "" : "=", encodeURIComponent(String(b)));
        }
    }
    function ne(a, b, c) {
        Math.max(b.length - (c || 0), 0);
        for (c = c || 0; c < b.length; c += 2) {
            me(b[c], b[c + 1], a);
        }
        return a;
    }
    function oe(a, b) {
        for (var c in b) {
            me(c, b[c], a);
        }
        return a;
    }
    function pe(a, b) {
        return le(arguments.length == 2 ? ne([a], arguments[1], 0) : ne([a], arguments, 1));
    }
    var qe = /#|$/;
    function re(a, b) {
        var c = a.search(qe);
        var d;
        t: {
            d = 0;
            var e = b.length;
            for (; (d = a.indexOf(b, d)) >= 0 && d < c;) {
                var f = a.charCodeAt(d - 1);
                if (f == 38 || f == 63) {
                    f = a.charCodeAt(d + e);
                    if (!f || f == 61 || f == 38 || f == 35) {
                        break t;
                    }
                }
                d += e + 1;
            }
            d = -1;
        }
        if (d < 0) {
            return n;
        }
        e = a.indexOf("&", d);
        if (e < 0 || e > c) {
            e = c;
        }
        d += b.length + 1;
        return va(a.substr(d, e - d));
    }
    function se(a) {
        if (a.charAt(0) == "?") {
            a = a.substr(1);
        }
        a = a.split("&");
        var b = {};
        for (var c = 0, d = a.length; c < d; c++) {
            var e = a[c].split("=");
            if ((e.length == 1 && e[0]) || e.length == 2) {
                var f = va(e[0] || "");
                var e = va(e[1] || "");
                if (f in b) {
                    if (fa(b[f])) {
                        cb(b[f], e);
                    } else {
                        b[f] = [b[f], e];
                    }
                } else {
                    b[f] = e;
                }
            }
        }
        return b;
    }
    function te(a) {
        if (a.charAt(0) == "#") {
            a = a.charAt(1) == "!" ? a.substr(2) : a.substr(1);
        }
        return se(a);
    }
    function ue(a) {
        a = oe([], a);
        a[0] = "";
        return a.join("");
    }
    function ve(a, b) {
        return le(oe([a], b));
    }
    var we = he;
    function xe(a, b) {
        var c = a.split("?", 2);
        a = c[0];
        var c = se(c[1] || "");
        var d;
        for (d in b) {
            c[d] = b[d];
        }
        return ve(a, c);
    }
    function ye(a, b) {
        var c = "";
        if (a.charAt(0) == "#") {
            c = a.charAt(1) == "!" ? a.substr(0, 2) : a.substr(0, 1);
        }
        var d = te(a);
        var e;
        for (e in b) {
            d[e] = b[e];
        }
        return c + ue(d);
    }
    function ze(a) {
        a = we(a);
        a = a === n ? n : a.split(".").reverse();
        return (
            (a === n ? p : a[0] == "com" && a[1].match(/^youtube(?:-nocookie)?$/) ? m : p) ||
            (a === n
                ? p
                : a[1] == "google"
                  ? m
                  : a[2] == "google"
                    ? a[0] == "au" && a[1] == "com"
                        ? m
                        : a[0] == "uk" && a[1] == "co"
                          ? m
                          : p
                    : p)
        );
    }
    var Ae = n;
    if (typeof XMLHttpRequest != "undefined") {
        Ae = function () {
            return new XMLHttpRequest();
        };
    } else if (typeof ActiveXObject != "undefined") {
        Ae = function () {
            return new ActiveXObject("Microsoft.XMLHTTP");
        };
    }
    function Be(a) {
        switch (a && "status" in a ? a.status : -1) {
            case 0:
            case 200:
            case 204:
            case 304:
                return m;
            default:
                return p;
        }
    }
    function Ce(a, b, c, d, e, f, k) {
        var l = Ae && Ae();
        if ("open" in l) {
            l.onreadystatechange = function () {
                if ((l && "readyState" in l ? l.readyState : 0) == 4 && b) {
                    b(l);
                }
            };
            c = (c || "GET").toUpperCase();
            d = d || "";
            l.open(c, a, m);
            if (f) {
                l.responseType = f;
            }
            if (k) {
                l.withCredentials = m;
            }
            a = c == "POST";
            if (e) {
                for (var r in e) {
                    l.setRequestHeader(r, e[r]);
                    if (r.toLowerCase() == "content-type") {
                        a = p;
                    }
                }
            }
            if (a) {
                l.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
            }
            l.send(d);
            return l;
        }
    }
    function Q(a, b) {
        var c = b.format || "JSON";
        if (b.ne) {
            a =
                document.location.protocol +
                "//" +
                document.location.hostname +
                (document.location.port ? ":" + document.location.port : "") +
                a;
        }
        var d = b.H;
        if (d) {
            a = xe(a, d);
        }
        var e = b.Gd || "";
        if ((d = b.G)) {
            e = se(e);
            tb(e, d);
            e = ue(e);
        }
        var f = p;
        var k;
        var l = Ce(
            a,
            function (a) {
                if (!f) {
                    f = m;
                    if (k) {
                        Yb(k);
                    }
                    var d = Be(a);
                    var e = n;
                    if (d || (a.status >= 400 && a.status < 500)) {
                        e = De(c, a);
                    }
                    if (d) {
                        t: {
                            switch (c) {
                                case "XML":
                                    d = parseInt(e && e.return_code, 10) == 0;
                                    break t;
                                case "RAW":
                                    d = m;
                                    break t;
                            }
                            d = !!e;
                        }
                    }
                    var e = e || {};
                    var l = b.Q || s;
                    if (d) {
                        if (b.B) {
                            b.B.call(l, a, e);
                        }
                    } else if (b.onError) {
                        b.onError.call(l, a, e);
                    }
                    if (b.ka) {
                        b.ka.call(l, a, e);
                    }
                }
            },
            b.method,
            e,
            b.headers,
            b.responseType,
            b.withCredentials
        );
        if (b.Lg && b.timeout > 0) {
            k = C(function () {
                if (!f) {
                    f = m;
                    l.abort();
                    Yb(k);
                    b.Lg.call(b.Q || s, l);
                }
            }, b.timeout);
        }
        return l;
    }
    function Ee(a, b) {
        var c = b || {};
        c.method = a.method.toUpperCase();
        if (c.method == "POST") {
            c.Gd = Od(a);
        } else {
            var d = new Ld();
            Pd(a, d, Sd);
            Md(d);
            var e = {};
            for (var f = 0; f < d.b.length; f++) {
                var k = d.b[f];
                e[k] = d.e[k];
            }
            d = c.H || {};
            tb(d, e);
            c.H = d;
        }
        Q(a.action, c);
    }
    function De(a, b) {
        var c = n;
        switch (a) {
            case "JSON":
                var d = b.responseText;
                var e = b.getResponseHeader("Content-Type") || "";
                if (d && e.indexOf("json") >= 0) {
                    c = Ud(d);
                }
                break;
            case "XML":
                if ((d = (d = b.responseXML) ? Fe(d) : n)) {
                    c = {};
                    y(d.getElementsByTagName("*"), function (a) {
                        c[a.tagName] = Ge(a);
                    });
                }
        }
        return c;
    }
    function He(a, b) {
        var c = b.onComplete || n;
        var d = b.onException || n;
        var e = b.onError || n;
        var f = b.update || n;
        var k = b.json || p;
        Ce(
            a,
            function (a) {
                if (Be(a)) {
                    var b = a.responseXML;
                    var A = b ? Fe(b) : n;
                    var b = !!b && !!A;
                    var I;
                    var O;
                    if (b && ((I = Ie(A, "return_code")), (O = Ie(A, "html_content")), I == 0)) {
                        if (f && O) {
                            K(f).innerHTML = O;
                        }
                        var P = Ie(A, "js_content");
                        if (P) {
                            var Z = document.createElement("script");
                            Z.text = P;
                            document.getElementsByTagName("head")[0].appendChild(Z);
                        }
                    }
                    if (c) {
                        if (b) {
                            b = Ie(A, "redirect_on_success");
                            if (I && b) {
                                window.location = b;
                            } else {
                                if ((A = Ie(A, I == 0 ? "success_message" : "error_message"))) {
                                    alert(A);
                                }
                                a = k ? eval("(" + O + ")") : a;
                                if (I == 0) {
                                    c(a);
                                } else if (d) {
                                    d(a);
                                }
                            }
                        } else if (a.responseText) {
                            c(a);
                        }
                    }
                } else if (e) {
                    e(a);
                }
            },
            b.method || "POST",
            b.postBody || n,
            b.headers || n
        );
    }
    function Fe(a) {
        if (!a) {
            return n;
        } else if ((a = ("responseXML" in a ? a.responseXML : a).getElementsByTagName("root")) && a.length > 0) {
            return a[0];
        } else {
            return n;
        }
    }
    function Ie(a, b) {
        if (!a) {
            return n;
        }
        var c = a.getElementsByTagName(b);
        if (c && c.length > 0) {
            return Ge(c[0]);
        } else {
            return n;
        }
    }
    function Ge(a) {
        var b = "";
        y(a.childNodes, function (a) {
            b += a.nodeValue;
        });
        return b;
    }
    var Je = {
        html5_ajax: "action_get_html5_token",
        watch_actions_ajax: "action_get_watch_actions_token",
        addto_ajax: "action_get_wl_token"
    };
    var Ke = {
        html5_ajax: "html5_ajax_token",
        watch_actions_ajax: "watch_actions_ajax_token",
        addto_ajax: "addto_ajax_token"
    };
    function Le(a, b) {
        if (B("watch_actions_ajax")) {
            if (a) {
                window.setTimeout(a, 0);
            }
        } else {
            var c = ie() + "/token_ajax";
            var d = {};
            d[Je.watch_actions_ajax] = 1;
            Q(c, {
                format: "RAW",
                method: "GET",
                H: d,
                ka: function (c) {
                    var d = se(c.responseText);
                    var k = d[Ke.watch_actions_ajax];
                    if (k) {
                        Wb("watch_actions_ajax", k);
                        if (a) {
                            a();
                        }
                    } else if (b) {
                        b(c, d);
                    }
                }
            });
        }
    }
    function Me() {}
    function Ne() {}
    x(Ne, Me);
    Ne.prototype.kb = function () {
        var a = 0;
        Hd(this.gb(m), function () {
            a++;
        });
        return a;
    };
    Ne.prototype.clear = function () {
        var a = Id(this.gb(m));
        var b = this;
        y(a, function (a) {
            b.remove(a);
        });
    };
    function Oe(a) {
        this.b = a;
    }
    x(Oe, Ne);
    q = Oe.prototype;
    q.isAvailable = function () {
        if (!this.b) {
            return p;
        }
        try {
            this.b.setItem("__sak", "1");
            this.b.removeItem("__sak");
            return m;
        } catch (a) {
            return p;
        }
    };
    q.set = function (a, b) {
        try {
            this.b.setItem(a, b);
        } catch (c) {
            if (this.b.length == 0) {
                g("Storage mechanism: Storage disabled");
            }
            g("Storage mechanism: Quota exceeded");
        }
    };
    q.get = function (a) {
        a = this.b.getItem(a);
        if (!ha(a) && a !== n) {
            g("Storage mechanism: Invalid value was encountered");
        }
        return a;
    };
    q.remove = function (a) {
        this.b.removeItem(a);
    };
    q.kb = function () {
        return this.b.length;
    };
    q.gb = function (a) {
        var b = 0;
        var c = this.b;
        var d = new Fd();
        d.b = function () {
            if (b >= c.length) {
                g(Ed);
            }
            var d;
            d = c.key(b++);
            if (a) {
                return d;
            }
            d = c.getItem(d);
            if (!ha(d)) {
                g("Storage mechanism: Invalid value was encountered");
            }
            return d;
        };
        return d;
    };
    q.clear = function () {
        this.b.clear();
    };
    q.key = function (a) {
        return this.b.key(a);
    };
    function Pe() {
        var a = n;
        try {
            a = window.localStorage || n;
        } catch (b) {}
        this.b = a;
    }
    x(Pe, Oe);
    function Qe() {
        var a = n;
        try {
            a = window.sessionStorage || n;
        } catch (b) {}
        this.b = a;
    }
    x(Qe, Oe);
    function Re(a) {
        this.Pa = a;
        this.Ae = new Xd();
    }
    q = Re.prototype;
    q.Pa = n;
    q.Ae = n;
    q.set = function (a, b) {
        if (ea(b)) {
            this.Pa.set(a, Wd(this.Ae, b));
        } else {
            this.Pa.remove(a);
        }
    };
    q.get = function (a) {
        var b;
        try {
            b = this.Pa.get(a);
        } catch (c) {
            return;
        }
        if (b !== n) {
            try {
                return Td(b);
            } catch (d) {
                g("Storage: Invalid value was encountered");
            }
        }
    };
    q.remove = function (a) {
        this.Pa.remove(a);
    };
    function Se(a) {
        Re.call(this, a);
    }
    x(Se, Re);
    function Te(a) {
        this.data = a;
    }
    function Ue(a) {
        if (!ea(a) || a instanceof Te) {
            return a;
        } else {
            return new Te(a);
        }
    }
    Se.prototype.set = function (a, b) {
        Se.P.set.call(this, a, Ue(b));
    };
    Se.prototype.b = function (a) {
        a = Se.P.get.call(this, a);
        if (!ea(a) || a instanceof Object) {
            return a;
        }
        g("Storage: Invalid value was encountered");
    };
    Se.prototype.get = function (a) {
        if ((a = this.b(a))) {
            a = a.data;
            if (!ea(a)) {
                g("Storage: Invalid value was encountered");
            }
        } else {
            a = h;
        }
        return a;
    };
    function Ve(a) {
        Re.call(this, a);
    }
    x(Ve, Se);
    function We(a) {
        var b = a.creation;
        a = a.expiration;
        return (!!a && a < v()) || (!!b && b > v());
    }
    Ve.prototype.set = function (a, b, c) {
        if ((b = Ue(b))) {
            if (c) {
                if (c < v()) {
                    Ve.prototype.remove.call(this, a);
                    return;
                }
                b.expiration = c;
            }
            b.creation = v();
        }
        Ve.P.set.call(this, a, b);
    };
    Ve.prototype.b = function (a, b) {
        var c = Ve.P.b.call(this, a);
        if (c) {
            if (!b && We(c)) {
                Ve.prototype.remove.call(this, a);
            } else {
                return c;
            }
        }
    };
    function Xe(a) {
        Re.call(this, a);
    }
    x(Xe, Ve);
    function Ye() {
        var a = Ze;
        var b = [];
        Hd(a.Pa.gb(m), function (c) {
            var d;
            try {
                d = Xe.prototype.b.call(a, c, m);
            } catch (e) {
                if (e == "Storage: Invalid value was encountered") {
                    return;
                }
                g(e);
            }
            if (We(d)) {
                b.push(c);
            }
        });
        y(b, function (b) {
            Xe.prototype.remove.call(a, b);
        });
    }
    function $e(a, b, c) {
        var d = c && c > 0 ? c : 0;
        c = d ? v() + d * 1000 : 0;
        if ((d = d ? Ze : af)) {
            if (!ha(b)) {
                b = JSON.stringify(b, h);
            }
            try {
                d.set(a, b, c);
            } catch (e) {
                d.remove(a);
            }
        }
    }
    function bf(a, b) {
        if (!af && !Ze) {
            return n;
        }
        var c;
        try {
            c = af.get(a);
            c = ha(c) ? c : Ze.get(a);
        } catch (d) {
            return n;
        }
        if (!ha(c)) {
            return n;
        }
        try {
            c = JSON.parse(c, b);
        } catch (e) {}
        return c;
    }
    function cf() {
        if (Ze) {
            Ye();
        }
    }
    var Ze = new Xe(new Pe());
    if (!Ze.Pa.isAvailable()) {
        Ze = n;
    }
    var af = new Xe(new Qe());
    if (!af.Pa.isAvailable()) {
        af = n;
    }
    function df() {
        var a = K("facebook_token_refresh_iframe");
        var b = z("FACEBOOK_TOKEN_REFRESH_URL");
        if (a && bf("facebook_token_refresh") != b) {
            $e("facebook_token_refresh", b, 3600);
            a.src = b;
        }
    }
    var ef = {};
    var ff = 0;
    function gf(a, b) {
        if (a) {
            var c = new Image();
            var d = "" + ff++;
            ef[d] = c;
            c.onload = c.onerror = function () {
                if (b && ef[d]) {
                    b();
                }
                delete ef[d];
            };
            c.src = a;
            c = eval("null");
        }
    }
    function hf(a, b) {
        var c = z("CONVERSION_CONFIG_DICT");
        if (c) {
            if (ha(b)) {
                var d = b.length == 24 && b.slice(0, 2) == "UC" ? b.substr(2) : b.length == 22 ? b : n;
                if (c.uid != d) {
                    return;
                }
            }
            var e = "followon_" + a;
            if (!c.baseUrl || !c.uid) {
                c = n;
            } else {
                var f = c.rmktEnabled;
                var d = c.focEnabled && !c.isAd;
                if (!f && !d) {
                    c = n;
                } else {
                    e = {
                        label: d ? e : "default"
                    };
                    if (f) {
                        f = {
                            utuid: c.uid,
                            type: a
                        };
                        if (c.vid) {
                            f.utvid = c.vid;
                        }
                        if (c.eventLabel) {
                            f.el = c.eventLabel;
                        }
                        if (c.playerStyle) {
                            f.ps = c.playerStyle;
                        }
                        if (c.feature) {
                            f.feature = c.feature;
                        }
                        if (c.ppe) {
                            f.ppe = c.ppe;
                        }
                        var k = [];
                        var l;
                        for (l in f) {
                            k.push(encodeURIComponent(l) + "=" + encodeURIComponent(f[l]));
                        }
                        e.data = k.join(";");
                    }
                    if (d && a == "view" && c.vid && c.uid && (c.oeid || c.ieid)) {
                        if (c.oeid) {
                            e.oeid = c.oeid;
                        }
                        if (c.ieid) {
                            e.ieid = c.ieid;
                        }
                        e.evid = c.vid;
                    }
                    if (d) {
                        e.foc_id = c.uid;
                    }
                    c = ve(c.baseUrl, e);
                }
            }
            if (c) {
                gf(c);
            }
        }
    }
    function jf(a) {
        a = bf("aid-" + a);
        if (!ka(a)) {
            return n;
        } else {
            return a;
        }
    }
    function kf() {
        var a = window.location.hash;
        if (!a || a.length < 5) {
            return n;
        }
        a = te(a).aid;
        if (ha(a)) {
            return a;
        } else {
            return n;
        }
    }
    function lf(a) {
        var b = {};
        b.aid = a;
        window.location.hash = ye(window.location.hash, b);
    }
    function mf(a, b, c) {
        if (!a) {
            return n;
        }
        b = {
            aid: a.aid || "!aid",
            foc_id: a.channel || "!foc_id",
            label: "followon_" + (b || "view"),
            origin: a.origin || "SHARE"
        };
        if (a.saw_ad) {
            b.saw_ad = "1";
        }
        if (c) {
            b.agcid = c;
        }
        return ve("http://www.gstatic.com/youtube/followonevent/l", b);
    }
    var nf = {};
    function of(a, b) {
        if (z("EVENTS_TRACKER_INSTALLED")) {
            var c = nf[a];
            if (!c) {
                var d = window._gaq._getAsyncTracker("eventsPageTracker");
                if (!d) {
                    return;
                }
                window._gaq.push(function () {
                    c = d._createEventTracker(a);
                    nf[a] = c;
                });
            }
            window._gaq.push(function () {
                c._trackEvent(b, h, h);
            });
        }
    }
    function pf(a, b, c) {
        of(a, b || "null");
        a = "a=" + a + (b ? "&" + b : "").replace(/\//g, "&");
        gf("/gen_204?" + a, c);
    }
    function qf() {
        var a = document.compatMode == "CSS1Compat" ? document.documentElement : document.body;
        var a = {
            a: "resolution",
            width: screen.width,
            height: screen.height,
            depth: screen.colorDepth,
            win_width: a.clientWidth,
            win_height: a.clientHeight
        };
        if (window.devicePixelRatio) {
            a.pixel_ratio = window.devicePixelRatio;
        }
        a = ue(a);
        gf("/gen_204?" + a, h);
    }
    function rf(a, b, c, d) {
        a = {
            name: a,
            locale: c,
            feature: d
        };
        for (var e in b) {
            a[e] = b[e];
        }
        b = ve("/sharing_services", a);
        gf(b);
    }
    function sf(a, b, c, d) {
        rf(
            a,
            {
                v: b
            },
            c,
            d
        );
    }
    function tf(a, b, c, d) {
        this.top = a;
        this.right = b;
        this.bottom = c;
        this.left = d;
    }
    q = tf.prototype;
    q.M = function () {
        return new tf(this.top, this.right, this.bottom, this.left);
    };
    q.contains = function (a) {
        if (!this || !a) {
            return p;
        } else if (a instanceof tf) {
            return a.left >= this.left && a.right <= this.right && a.top >= this.top && a.bottom <= this.bottom;
        } else {
            return a.x >= this.left && a.x <= this.right && a.y >= this.top && a.y <= this.bottom;
        }
    };
    q.ceil = function () {
        this.top = Math.ceil(this.top);
        this.right = Math.ceil(this.right);
        this.bottom = Math.ceil(this.bottom);
        this.left = Math.ceil(this.left);
        return this;
    };
    q.floor = function () {
        this.top = Math.floor(this.top);
        this.right = Math.floor(this.right);
        this.bottom = Math.floor(this.bottom);
        this.left = Math.floor(this.left);
        return this;
    };
    q.round = function () {
        this.top = Math.round(this.top);
        this.right = Math.round(this.right);
        this.bottom = Math.round(this.bottom);
        this.left = Math.round(this.left);
        return this;
    };
    q.scale = function (a, b) {
        var c = ia(b) ? b : a;
        this.left *= a;
        this.right *= a;
        this.top *= c;
        this.bottom *= c;
        return this;
    };
    function uf(a, b, c, d) {
        this.left = a;
        this.top = b;
        this.width = c;
        this.height = d;
    }
    q = uf.prototype;
    q.M = function () {
        return new uf(this.left, this.top, this.width, this.height);
    };
    q.contains = function (a) {
        if (a instanceof uf) {
            return (
                this.left <= a.left &&
                this.left + this.width >= a.left + a.width &&
                this.top <= a.top &&
                this.top + this.height >= a.top + a.height
            );
        } else {
            return (
                a.x >= this.left && a.x <= this.left + this.width && a.y >= this.top && a.y <= this.top + this.height
            );
        }
    };
    q.ceil = function () {
        this.left = Math.ceil(this.left);
        this.top = Math.ceil(this.top);
        this.width = Math.ceil(this.width);
        this.height = Math.ceil(this.height);
        return this;
    };
    q.floor = function () {
        this.left = Math.floor(this.left);
        this.top = Math.floor(this.top);
        this.width = Math.floor(this.width);
        this.height = Math.floor(this.height);
        return this;
    };
    q.round = function () {
        this.left = Math.round(this.left);
        this.top = Math.round(this.top);
        this.width = Math.round(this.width);
        this.height = Math.round(this.height);
        return this;
    };
    q.scale = function (a, b) {
        var c = ia(b) ? b : a;
        this.left *= a;
        this.width *= a;
        this.top *= c;
        this.height *= c;
        return this;
    };
    function vf(a, b, c) {
        if (ha(b)) {
            wf(a, c, b);
        } else {
            jb(b, qa(wf, a));
        }
    }
    function wf(a, b, c) {
        var d;
        d = Ia(c);
        t: if (
            a.style[d] === h &&
            ((c = (tc ? "Webkit" : sc ? "Moz" : F ? "ms" : rc ? "O" : n) + Ka(c)), a.style[c] !== h)
        ) {
            d = c;
            break t;
        }
        if (d) {
            a.style[d] = b;
        }
    }
    function xf(a, b) {
        var c = Yc(a);
        if (c.defaultView && c.defaultView.getComputedStyle && (c = c.defaultView.getComputedStyle(a, n))) {
            return c[b] || c.getPropertyValue(b) || "";
        } else {
            return "";
        }
    }
    function yf(a, b) {
        return xf(a, b) || (a.currentStyle ? a.currentStyle[b] : n) || (a.style && a.style[b]);
    }
    function zf(a) {
        var b = a.getBoundingClientRect();
        if (F) {
            a = a.ownerDocument;
            b.left -= a.documentElement.clientLeft + a.body.clientLeft;
            b.top -= a.documentElement.clientTop + a.body.clientTop;
        }
        return b;
    }
    function Af(a) {
        if (F && !Hc(8)) {
            return a.offsetParent;
        }
        var b = Yc(a);
        var c = yf(a, "position");
        var d = c == "fixed" || c == "absolute";
        for (a = a.parentNode; a && a != b; a = a.parentNode) {
            c = yf(a, "position");
            d = d && c == "static" && a != b.documentElement && a != b.body;
            if (
                !d &&
                (a.scrollWidth > a.clientWidth ||
                    a.scrollHeight > a.clientHeight ||
                    c == "fixed" ||
                    c == "absolute" ||
                    c == "relative")
            ) {
                return a;
            }
        }
        return n;
    }
    function Bf(a) {
        var b = new tf(0, Infinity, Infinity, 0);
        var c = Wc(a);
        var d = c.b.body;
        var e = c.b.documentElement;
        var f = !tc && cd(c.b) ? c.b.documentElement : c.b.body;
        for (; (a = Af(a));) {
            if (
                (!F || a.clientWidth != 0) &&
                (!tc || a.clientHeight != 0 || a != d) &&
                a != d &&
                a != e &&
                yf(a, "overflow") != "visible"
            ) {
                var k = Cf(a);
                var l;
                l = a;
                if (sc && !Gc("1.9")) {
                    var r = parseFloat(xf(l, "borderLeftWidth"));
                    if (Df(l)) {
                        var A = l.offsetWidth - l.clientWidth - r - parseFloat(xf(l, "borderRightWidth"));
                        var r = r + A;
                    }
                    l = new ec(r, parseFloat(xf(l, "borderTopWidth")));
                } else {
                    l = new ec(l.clientLeft, l.clientTop);
                }
                k.x += l.x;
                k.y += l.y;
                b.top = Math.max(b.top, k.y);
                b.right = Math.min(b.right, k.x + a.clientWidth);
                b.bottom = Math.min(b.bottom, k.y + a.clientHeight);
                b.left = Math.max(b.left, k.x);
            }
        }
        d = f.scrollLeft;
        f = f.scrollTop;
        b.left = Math.max(b.left, d);
        b.top = Math.max(b.top, f);
        c = bd(c.b.parentWindow || c.b.defaultView || window);
        b.right = Math.min(b.right, d + c.width);
        b.bottom = Math.min(b.bottom, f + c.height);
        if (b.top >= 0 && b.left >= 0 && b.bottom > b.top && b.right > b.left) {
            return b;
        } else {
            return n;
        }
    }
    function Ef(a) {
        var b = document.body;
        var c = Cf(a);
        var d = Cf(b);
        var e = Ff(b);
        var f = c.x - d.x - e.left;
        var c = c.y - d.y - e.top;
        var d = b.clientHeight - a.offsetHeight;
        var e = b.scrollLeft;
        var k = b.scrollTop;
        var e = e + Math.min(f, Math.max(f - (b.clientWidth - a.offsetWidth), 0));
        var k = k + Math.min(c, Math.max(c - d, 0));
        a = new ec(e, k);
        b.scrollLeft = a.x;
        b.scrollTop = a.y;
    }
    function Cf(a) {
        var b;
        var c = Yc(a);
        var d = yf(a, "position");
        var e =
            sc &&
            c.getBoxObjectFor &&
            !a.getBoundingClientRect &&
            d == "absolute" &&
            (b = c.getBoxObjectFor(a)) &&
            (b.screenX < 0 || b.screenY < 0);
        var f = new ec(0, 0);
        var k;
        b = c ? Yc(c) : document;
        k = F && !Hc(9) && !Cd(Wc(b)) ? b.body : b.documentElement;
        if (a == k) {
            return f;
        }
        if (a.getBoundingClientRect) {
            b = zf(a);
            a = Dd(Wc(c));
            f.x = b.left + a.x;
            f.y = b.top + a.y;
        } else if (c.getBoxObjectFor && !e) {
            b = c.getBoxObjectFor(a);
            a = c.getBoxObjectFor(k);
            f.x = b.screenX - a.screenX;
            f.y = b.screenY - a.screenY;
        } else {
            b = a;
            do {
                f.x += b.offsetLeft;
                f.y += b.offsetTop;
                if (b != a) {
                    f.x += b.clientLeft || 0;
                    f.y += b.clientTop || 0;
                }
                if (tc && yf(b, "position") == "fixed") {
                    f.x += c.body.scrollLeft;
                    f.y += c.body.scrollTop;
                    break;
                }
                b = b.offsetParent;
            } while (b && b != a);
            if (rc || (tc && d == "absolute")) {
                f.y -= c.body.offsetTop;
            }
            for (b = a; (b = Af(b)) && b != c.body && b != k;) {
                f.x -= b.scrollLeft;
                if (!rc || b.tagName != "TR") {
                    f.y -= b.scrollTop;
                }
            }
        }
        return f;
    }
    function Gf(a) {
        var b = new ec();
        if (a.nodeType == 1) {
            if (a.getBoundingClientRect) {
                var c = zf(a);
                b.x = c.left;
                b.y = c.top;
            } else {
                var c = Dd(Wc(a));
                var d = Cf(a);
                b.x = d.x - c.x;
                b.y = d.y - c.y;
            }
            if (sc && !Gc(12)) {
                var e;
                if (F) {
                    e = "-ms-transform";
                } else if (tc) {
                    e = "-webkit-transform";
                } else if (rc) {
                    e = "-o-transform";
                } else if (sc) {
                    e = "-moz-transform";
                }
                var f;
                if (e) {
                    f = yf(a, e);
                }
                if (!f) {
                    f = yf(a, "transform");
                }
                if (f) {
                    a = f.match(Hf);
                    a = !a ? new ec(0, 0) : new ec(parseFloat(a[1]), parseFloat(a[2]));
                } else {
                    a = new ec(0, 0);
                }
                b = new ec(b.x + a.x, b.y + a.y);
            }
        } else {
            e = ja(a.hh);
            f = a;
            if (a.targetTouches) {
                f = a.targetTouches[0];
            } else if (e && a.Ra.targetTouches) {
                f = a.Ra.targetTouches[0];
            }
            b.x = f.clientX;
            b.y = f.clientY;
        }
        return b;
    }
    function If(a, b) {
        if (typeof a == "number") {
            a = (b ? Math.round(a) : a) + "px";
        }
        return a;
    }
    function Jf(a, b) {
        a.style.height = If(b, m);
    }
    function Kf(a) {
        if (yf(a, "display") != "none") {
            return Lf(a);
        }
        var b = a.style;
        var c = b.display;
        var d = b.visibility;
        var e = b.position;
        b.visibility = "hidden";
        b.position = "absolute";
        b.display = "inline";
        a = Lf(a);
        b.display = c;
        b.position = e;
        b.visibility = d;
        return a;
    }
    function Lf(a) {
        var b = a.offsetWidth;
        var c = a.offsetHeight;
        var d = tc && !b && !c;
        if ((!ea(b) || d) && a.getBoundingClientRect) {
            a = zf(a);
            return new gc(a.right - a.left, a.bottom - a.top);
        } else {
            return new gc(b, c);
        }
    }
    function Mf(a) {
        var b = Cf(a);
        a = Kf(a);
        return new uf(b.x, b.y, a.width, a.height);
    }
    function Df(a) {
        return yf(a, "direction") == "rtl";
    }
    function Nf(a, b) {
        if (/^\d+px?$/.test(b)) {
            return parseInt(b, 10);
        }
        var c = a.style.left;
        var d = a.runtimeStyle.left;
        a.runtimeStyle.left = a.currentStyle.left;
        a.style.left = b;
        var e = a.style.pixelLeft;
        a.style.left = c;
        a.runtimeStyle.left = d;
        return e;
    }
    function Of(a, b) {
        var c = a.currentStyle ? a.currentStyle[b] : n;
        if (c) {
            return Nf(a, c);
        } else {
            return 0;
        }
    }
    var Pf = {
        thin: 2,
        medium: 4,
        thick: 6
    };
    function Qf(a, b) {
        if ((a.currentStyle ? a.currentStyle[b + "Style"] : n) == "none") {
            return 0;
        }
        var c = a.currentStyle ? a.currentStyle[b + "Width"] : n;
        if (c in Pf) {
            return Pf[c];
        } else {
            return Nf(a, c);
        }
    }
    function Ff(a) {
        if (F) {
            var b = Qf(a, "borderLeft");
            var c = Qf(a, "borderRight");
            var d = Qf(a, "borderTop");
            a = Qf(a, "borderBottom");
            return new tf(d, c, a, b);
        }
        b = xf(a, "borderLeftWidth");
        c = xf(a, "borderRightWidth");
        d = xf(a, "borderTopWidth");
        a = xf(a, "borderBottomWidth");
        return new tf(parseFloat(d), parseFloat(c), parseFloat(a), parseFloat(b));
    }
    var Hf = /matrix\([0-9\.\-]+, [0-9\.\-]+, [0-9\.\-]+, [0-9\.\-]+, ([0-9\.\-]+)p?x?, ([0-9\.\-]+)p?x?\)/;
    function R(a, b, c) {
        if (a.dataset) {
            a.dataset[Rf(b)] = c;
        } else {
            a.setAttribute("data-" + b, c);
        }
    }
    function S(a, b) {
        if (a.dataset) {
            return a.dataset[Rf(b)];
        } else {
            return a.getAttribute("data-" + b);
        }
    }
    function Sf(a, b) {
        if (a.dataset) {
            delete a.dataset[Rf(b)];
        } else {
            a.removeAttribute("data-" + b);
        }
    }
    function Tf(a, b) {
        if (a.dataset) {
            return Rf(b) in a.dataset;
        } else if (a.hasAttribute) {
            return !!a.hasAttribute("data-" + b);
        } else {
            return !!a.getAttribute("data-" + b);
        }
    }
    var Uf = {};
    function Rf(a) {
        return (
            Uf[a] ||
            (Uf[a] = String(a).replace(/\-([a-z])/g, function (a, c) {
                return c.toUpperCase();
            }))
        );
    }
    function Vf(a) {
        var b = a.__yt_uid_key;
        if (!b) {
            b = Wf();
            a.__yt_uid_key = b;
        }
        return b;
    }
    var Wf = t("yt.dom.getNextId_");
    if (!Wf) {
        Wf = function () {
            return ++Xf;
        };
        w("yt.dom.getNextId_", Wf);
        var Xf = 0;
    }
    function Yf(a) {
        var b = a.cloneNode(p);
        if (b.tagName == "TR" || b.tagName == "SELECT") {
            y(a.childNodes, function (a) {
                b.appendChild(Yf(a));
            });
        } else {
            b.innerHTML = a.innerHTML;
        }
        return b;
    }
    function Zf(a) {
        a = Yf(K(a));
        a.removeAttribute("id");
        return a;
    }
    function $f(a, b) {
        a = K(a);
        b = K(b);
        return !!Bd(
            a,
            function (a) {
                return a === b;
            },
            m,
            h
        );
    }
    function ag(a, b, c) {
        a = Zc(a, b, c);
        if (a.length) {
            return a[0];
        } else {
            return n;
        }
    }
    function bg(a, b) {
        if ("disabled" in a) {
            a.disabled = !b;
        }
        if (a.nodeType == 1) {
            Uc(a, "disabled", !b);
        }
        if (a.hasChildNodes()) {
            for (var c = 0, d; (d = a.childNodes[c]); ++c) {
                bg(d, b);
            }
        }
    }
    function cg(a, b) {
        if (a in b) {
            return b[a];
        }
        var c = a.charAt(0).toUpperCase() + a.substr(1);
        if ("moz" + c in b) {
            return b["moz" + c];
        }
        if ("ms" + c in b) {
            return b["ms" + c];
        }
        if ("o" + c in b) {
            return b["o" + c];
        }
        if ("webkit" + c in b) {
            return b["webkit" + c];
        }
    }
    function dg() {
        var a = document;
        var b;
        Pa(["fullscreenElement", "fullScreenElement"], function (c) {
            b = cg(c, a);
            return !!b;
        });
        return b;
    }
    function eg(a) {
        if ((a = a || window.event)) {
            for (var b in a) {
                if (!(b in fg)) {
                    this[b] = a[b];
                }
            }
            this.scale = a.scale;
            this.rotation = a.rotation;
            this.hb = a;
            if ((b = a.target || a.srcElement) && b.nodeType == 3) {
                b = b.parentNode;
            }
            this.target = b;
            if ((b = a.relatedTarget)) {
                try {
                    b = b.nodeName && b;
                } catch (c) {
                    b = n;
                }
            } else if (this.type == "mouseover") {
                b = a.fromElement;
            } else if (this.type == "mouseout") {
                b = a.toElement;
            }
            this.relatedTarget = b;
            this.clientX = a.clientX != h ? a.clientX : a.pageX;
            this.clientY = a.clientY != h ? a.clientY : a.pageY;
            if (document.body && document.documentElement) {
                b = document.body.scrollLeft + document.documentElement.scrollLeft;
                var d = document.body.scrollTop + document.documentElement.scrollTop;
                this.pageX = a.pageX != h ? a.pageX : a.clientX + b;
                this.pageY = a.pageY != h ? a.pageY : a.clientY + d;
            }
            this.keyCode = a.keyCode ? a.keyCode : a.which;
            this.charCode = a.charCode || (this.type == "keypress" ? this.keyCode : 0);
            this.altKey = a.altKey;
            this.ctrlKey = a.ctrlKey;
            this.shiftKey = a.shiftKey;
            if (this.type == "MozMousePixelScroll") {
                this.wheelDeltaX = a.axis == a.HORIZONTAL_AXIS ? a.detail : 0;
                this.wheelDeltaY = a.axis == a.HORIZONTAL_AXIS ? 0 : a.detail;
            } else if (window.opera) {
                this.wheelDeltaX = 0;
                this.wheelDeltaY = a.detail;
            } else if (a.wheelDelta % 120 == 0) {
                if ("WebkitTransform" in document.documentElement.style) {
                    if (window.b && navigator.platform.indexOf("Mac") == 0) {
                        this.wheelDeltaX = a.wheelDeltaX / -30;
                        this.wheelDeltaY = a.wheelDeltaY / -30;
                    } else {
                        this.wheelDeltaX = a.wheelDeltaX / -1.2;
                        this.wheelDeltaY = a.wheelDeltaY / -1.2;
                    }
                } else {
                    this.wheelDeltaX = 0;
                    this.wheelDeltaY = a.wheelDelta / -1.6;
                }
            } else {
                this.wheelDeltaX = a.wheelDeltaX / -3;
                this.wheelDeltaY = a.wheelDeltaY / -3;
            }
        }
    }
    q = eg.prototype;
    q.hb = n;
    q.type = "";
    q.target = n;
    q.relatedTarget = n;
    q.currentTarget = n;
    q.data = n;
    q.keyCode = 0;
    q.charCode = 0;
    q.altKey = p;
    q.ctrlKey = p;
    q.shiftKey = p;
    q.clientX = 0;
    q.clientY = 0;
    q.pageX = 0;
    q.pageY = 0;
    q.wheelDeltaX = 0;
    q.wheelDeltaY = 0;
    q.rotation = 0;
    q.scale = 1;
    q.preventDefault = function () {
        this.hb.returnValue = p;
        if (this.hb.preventDefault) {
            this.hb.preventDefault();
        }
    };
    q.stopPropagation = function () {
        this.hb.cancelBubble = m;
        if (this.hb.stopPropagation) {
            this.hb.stopPropagation();
        }
    };
    var fg = {
        stopPropagation: 1,
        preventMouseEvent: 1,
        preventManipulation: 1,
        preventDefault: 1,
        layerX: 1,
        layerY: 1,
        scale: 1,
        rotation: 1
    };
    var gg = t("yt.events.listeners_") || {};
    w("yt.events.listeners_", gg);
    var hg = t("yt.events.counter_") || {
        count: 0
    };
    w("yt.events.counter_", hg);
    function ig(a, b, c, d) {
        return ob(gg, function (e) {
            return e[0] == a && e[1] == b && e[2] == c && e[4] == !!d;
        });
    }
    function T(a, b, c, d) {
        if (!a || (!a.addEventListener && !a.attachEvent)) {
            return "";
        }
        d = !!d;
        var e = ig(a, b, c, d);
        if (e) {
            return e;
        }
        var e = ++hg.count + "";
        var f = (b == "mouseenter" || b == "mouseleave") && !!a.addEventListener && !("onmouseenter" in document);
        var k;
        k = f
            ? function (d) {
                  d = new eg(d);
                  if (
                      !Bd(
                          d.relatedTarget,
                          function (b) {
                              return b == a;
                          },
                          m
                      )
                  ) {
                      d.currentTarget = a;
                      d.type = b;
                      return c.call(a, d);
                  }
              }
            : function (b) {
                  b = new eg(b);
                  b.currentTarget = a;
                  return c.call(a, b);
              };
        gg[e] = [a, b, c, k, d];
        if (a.addEventListener) {
            if (b == "mouseenter" && f) {
                a.addEventListener("mouseover", k, d);
            } else if (b == "mouseleave" && f) {
                a.addEventListener("mouseout", k, d);
            } else if (b == "mousewheel" && "MozBoxSizing" in document.documentElement.style) {
                a.addEventListener("MozMousePixelScroll", k, d);
            } else {
                a.addEventListener(b, k, d);
            }
        } else {
            a.attachEvent("on" + b, k);
        }
        return e;
    }
    function jg(a, b) {
        var c;
        return (c = T(
            a,
            "click",
            function () {
                U(c);
                b.apply(a, arguments);
            },
            h
        ));
    }
    function kg(a) {
        return lg(a, "click", mg, function (a) {
            return a.nodeName.toLowerCase() === "a" && m;
        });
    }
    function V(a, b, c, d) {
        return lg(a, b, c, function (a) {
            return J(a, d);
        });
    }
    function lg(a, b, c, d) {
        var e = a || document;
        return T(e, b, function (a) {
            var b = Bd(
                a.target,
                function (a) {
                    return a === e || d(a);
                },
                m
            );
            if (b && b !== e && !b.disabled) {
                a.currentTarget = b;
                c.call(b, a);
            }
        });
    }
    function ng(a, b, c) {
        if ((a = ig(a, b, c, p))) {
            U(a);
        }
    }
    function U(a) {
        if (typeof a == "string") {
            a = [a];
        }
        y(a, function (a) {
            if (a in gg) {
                var c = gg[a];
                var d = c[0];
                var e = c[1];
                var f = c[3];
                var c = c[4];
                if (d.removeEventListener) {
                    d.removeEventListener(e, f, c);
                } else {
                    d.detachEvent("on" + e, f);
                }
                delete gg[a];
            }
        });
    }
    function og(a) {
        a = a || window.event;
        a.cancelBubble = m;
        if (a.stopPropagation) {
            a.stopPropagation();
        }
    }
    function pg(a) {
        if (document.createEvent) {
            var b = document.createEvent("HTMLEvents");
            b.initEvent("click", m, m);
            a.dispatchEvent(b);
        } else {
            b = document.createEventObject();
            a.fireEvent("onclick", b);
        }
    }
    function qg(a, b) {
        this.e = a;
        this.V = b;
        this.g = Zc("img", n, a)[0];
        this.A = this.i = 0;
        this.onError = function () {};
        this.b = {};
        this.k = n;
        this.F = [];
    }
    x(qg, Kb);
    q = qg.prototype;
    q.S = function () {
        U(this.F);
        this.F = [];
        this.b = {};
        this.g = n;
        qg.P.S.call(this);
    };
    function rg(a, b, c) {
        if (a.Vc(b)) {
            if (c) {
                c();
            }
        } else if (!(b in a.b) || a.b[b] != "requested") {
            if (b in a.b && a.b[b] == "error") {
                a.onError();
            } else {
                var d = new Image();
                a.F.push(
                    T(
                        d,
                        "load",
                        u(function () {
                            this.b[b] = "loaded";
                            if (c) {
                                c();
                            }
                        }, a)
                    )
                );
                a.F.push(
                    T(
                        d,
                        "error",
                        u(function () {
                            this.b[b] = "error";
                            this.onError();
                        }, a)
                    )
                );
                d.src = b;
            }
        }
    }
    q.Vc = function (a) {
        return a in this.b && this.b[a] == "loaded";
    };
    q.start = function () {
        if (this.k) {
            this.stop();
        }
        this.ee();
    };
    q.ee = function () {
        if (this.i == this.A) {
            this.i = 0;
        }
        this.ge();
        this.i++;
        var a = 1000 / this.fe();
        this.k = C(u(this.ee, this), a);
    };
    q.stop = function () {
        if (this.k) {
            window.clearInterval(this.k);
            this.k = n;
        }
    };
    q.fe = function () {
        return 1;
    };
    function sg(a, b) {
        qg.call(this, a, b);
        this.j = tg(this.g.src.substring(0, this.g.src.lastIndexOf("/") + 1));
        this.L = this.g.src;
        this.A = ug.length;
    }
    x(sg, qg);
    function tg(a) {
        var b = [];
        y(ug, function (c) {
            b.push(a + c);
        });
        return b;
    }
    sg.prototype.Jd = function (a) {
        if (Qa(this.j, this.Vc, this)) {
            if (a) {
                a();
            }
        } else {
            y(
                this.j,
                u(function (b) {
                    rg(
                        this,
                        b,
                        u(function () {
                            if (Qa(this.j, this.Vc, this) && a) {
                                a();
                            }
                        }, this)
                    );
                }, this)
            );
        }
    };
    sg.prototype.ge = function () {
        this.g.src = this.j[this.i];
    };
    sg.prototype.stop = function () {
        sg.P.stop.call(this);
        this.g.src = this.L;
    };
    var ug = ["1.jpg", "2.jpg", "3.jpg"];
    function vg(a, b) {
        if ((a = K(a)) && a.style) {
            a.style.display = b ? "" : "none";
            Uc(a, "hid", !b);
        }
    }
    function wg(a) {
        a = K(a);
        if (!a) {
            return p;
        } else {
            return a.style.display != "none" && !J(a, "hid");
        }
    }
    function xg(a) {
        if ((a = K(a))) {
            if (wg(a)) {
                a.style.display = "none";
                G(a, "hid");
            } else {
                a.style.display = "";
                H(a, "hid");
            }
        }
    }
    function yg(a, b) {
        if ((a = K(a))) {
            a.style.visibility = b ? "visible" : "hidden";
        }
    }
    function zg(a) {
        a = K(a);
        if (!a) {
            return n;
        }
        var b = 0;
        var c = 0;
        if (a.offsetParent) {
            do {
                b += a.offsetLeft;
                c += a.offsetTop;
            } while ((a = a.offsetParent));
        }
        return new ec(b, c);
    }
    function W(a) {
        y(arguments, function (a) {
            vg(a, m);
        });
    }
    function X(a) {
        y(arguments, function (a) {
            vg(a, p);
        });
    }
    function Ag(a) {
        y(arguments, xg);
    }
    function Bg(a, b, c) {
        if ((a = K(a)) && a.style) {
            t: {
                var d = document.body;
                if (d.style[b] == h) {
                    b = b.charAt(0).toUpperCase() + b.substr(1);
                    for (var e = ["Moz", "Webkit", "ms", "O"], f = 0; f < e.length; f++) {
                        if (d.style[e[f] + b] != h) {
                            b = e[f] + b;
                            break t;
                        }
                    }
                    b = h;
                }
            }
            if (b) {
                a.style[b] = c;
            }
        }
    }
    function Cg(a, b, c) {
        this.D = a;
        this.g = b.frame_width;
        this.j = b.frame_height;
        this.k = b.number_of_frames;
        this.b = b.max_frames_per_row;
        this.e = b.max_frames_per_column;
        this.A = c.replace("$N", b.image_name_pattern);
        this.i = b.url_signatures;
    }
    function Dg(a, b) {
        var c = a.i.length > 1 ? a.i[b] : a.i[0];
        var d = a.A;
        var d = d.replace("$L", a.D + "");
        var d = d.replace("$M", b + "");
        return (d = ve(d, {
            sigh: c
        }));
    }
    function Eg(a) {
        this.g = a.url_pattern;
        this.b = Fg(this, a.levels);
        this.e = {};
    }
    function Fg(a, b) {
        var c = [];
        y(
            b,
            function (a, b) {
                c.push(new Cg(b, a, this.g));
            },
            a
        );
        return c;
    }
    function Gg(a, b) {
        qg.call(this, a, b);
        this.ob = n;
        this.j = 0;
        Kf(this.g);
    }
    x(Gg, qg);
    q = Gg.prototype;
    q.Jd = function (a) {
        Hg(
            this,
            u(function () {
                this.L = Kf(this.e);
                var b;
                t: {
                    b = this.ob;
                    var c = this.L.width;
                    var d = b.e[c];
                    if (!d) {
                        for (d = 0; d < b.b.length; d++) {
                            if (b.b[d].g >= c) {
                                b = b.e[c] = d;
                                break t;
                            }
                        }
                        d = b.b.length - 1;
                        b.e[c] = d;
                    }
                    b = d;
                }
                this.j = b;
                this.A = this.ob.b[this.j].k;
                Ig(this, 0, a);
            }, this)
        );
    };
    function Ig(a, b, c) {
        var d = a.ob.b[a.j];
        b = Dg(d, Math.floor(b / (d.b * d.e)));
        rg(a, b, c);
    }
    function Hg(a, b) {
        Q("/storyboard_info_ajax", {
            H: {
                action_get_storyboard_info: 1,
                v: a.V
            },
            B: function (a, d) {
                this.ob = new Eg(d.storyboard);
                if (b) {
                    b();
                }
            },
            onError: a.onError,
            Q: a
        });
    }
    q.start = function () {
        X(this.g);
        Gg.P.start.call(this);
    };
    q.ge = function () {
        var a;
        var b;
        var c;
        var d;
        var e = this.ob.b[this.j];
        a = e.b * e.e;
        d = Math.floor(this.i / (e.b * e.e)) * a;
        e = Math.min(d + a - 1, e.k - 1);
        d = [d, e];
        e = this.i + Jg[this.j];
        if (e > d[1] && e < this.A) {
            Ig(this, d[1] + 1);
        }
        d = this.ob.b[this.j];
        a = this.i;
        e = this.L;
        c = a % (d.b * d.e);
        b = c % d.b;
        c = Math.floor(c / d.b);
        var f = e.width / d.g;
        var k = (d.j - d.g / (e.width / e.height)) / 2;
        a = Dg(d, Math.floor(a / (d.b * d.e)));
        b = Math.floor(b * d.g * f);
        c = Math.floor((c * d.j + k) * f);
        d = e.width * d.b + "px auto";
        e = "url(" + a + ")";
        a = -b + "px " + -c + "px";
        if (this.e.style.backgroundImage != e) {
            Bg(this.e, "backgroundImage", e);
        }
        if (this.e.style.backgroundSize != d) {
            Bg(this.e, "backgroundSize", d);
        }
        Bg(this.e, "backgroundPosition", a);
    };
    q.stop = function () {
        Gg.P.stop.call(this);
        W(this.g);
        Bg(this.e, "backgroundImage", "");
        Bg(this.e, "backgroundPosition", "");
        Bg(this.e, "backgroundSize", "");
    };
    q.fe = function () {
        return Kg[this.j];
    };
    var Kg = [5, 5, 5, 3];
    var Jg = [10, 10, 10, 5];
    function Lg(a, b, c) {
        this.k = a;
        this.Y = b;
        this.j = this.g = this.A = p;
        this.i = function () {};
        this.e = n;
        if (c) {
            this.e = new Gg(this.k, this.Y);
            this.e.onError = u(this.Of, this);
        } else {
            this.e = new sg(this.k, this.Y);
        }
    }
    x(Lg, Kb);
    q = Lg.prototype;
    q.S = function () {
        Mg(this);
        Lg.P.S.call(this);
    };
    q.Of = function () {
        Mg(this);
        this.e = new sg(this.k, this.Y);
        this.load(u(this.start, this));
    };
    q.load = function (a) {
        if (a) {
            this.i = a;
        }
        if (this.b) {
            this.i();
        } else {
            this.e.Jd(u(this.Bf, this));
        }
    };
    q.Bf = function () {
        this.b = m;
        this.i();
    };
    function Mg(a) {
        if (a.g) {
            a.stop();
        }
        Mb(a.e);
        a.e = n;
        a.i = function () {};
        a.A = p;
    }
    q.start = function () {
        if (this.b && !this.g) {
            if (this.j) {
                this.j = p;
            } else {
                this.g = m;
                this.e.start();
            }
        }
    };
    q.stop = function () {
        if (this.g) {
            this.e.stop();
            this.g = p;
        } else if (!this.A) {
            this.j = m;
        }
    };
    var Ng = {};
    var Og = "ontouchstart" in document;
    function Pg(a, b, c) {
        if (!(b in Ng)) {
            Ng[b] = new Nb();
        }
        Ng[b].Z(a, c);
    }
    function Qg(a, b) {
        if ("click" in Ng) {
            var c = Ng.click;
            c.Ja(a, b);
            if (c.kb() <= 0) {
                c.dispose();
                delete Ng.click;
            }
        }
    }
    function Rg(a, b, c) {
        var d;
        switch (a) {
            case "mouseover":
            case "mouseout":
                d = 3;
                break;
            case "mouseenter":
            case "mouseleave":
                d = 9;
        }
        return Bd(
            c,
            function (a) {
                return J(a, b);
            },
            m,
            d
        );
    }
    function Sg(a) {
        var b = (a.type == "mouseover" && "mouseenter" in Ng) || (a.type == "mouseout" && "mouseleave" in Ng);
        var c = a.type in Ng || b;
        if (a.target.tagName != "HTML" && c) {
            if (b) {
                var b = a.type == "mouseover" ? "mouseenter" : "mouseleave";
                var c = Ng[b];
                var d;
                for (d in c.ja) {
                    var e = Rg(b, d, a.target);
                    if (
                        e &&
                        !Bd(
                            a.relatedTarget,
                            function (a) {
                                return a == e;
                            },
                            m
                        )
                    ) {
                        c.K(d, e, b, a);
                    }
                }
            }
            if ((b = Ng[a.type])) {
                for (d in b.ja) {
                    if ((e = Rg(a.type, d, a.target))) {
                        b.K(d, e, a.type, a);
                    }
                }
            }
        }
    }
    T(document, "blur", Sg, m);
    T(document, "change", Sg, m);
    T(document, "click", Sg);
    T(document, "focus", Sg, m);
    T(document, "mouseover", Sg);
    T(document, "mouseout", Sg);
    T(document, "mousedown", Sg);
    T(document, "keydown", Sg);
    T(document, "keyup", Sg);
    T(document, "keypress", Sg);
    T(document, "cut", Sg);
    T(document, "paste", Sg);
    if (Og) {
        T(document, "touchstart", Sg);
        T(document, "touchend", Sg);
        T(document, "touchcancel", Sg);
    }
    var Tg = (window.yt && window.yt.uix && window.yt.uix.widgets_) || {};
    w("yt.uix.widgets_", Tg);
    function Ug(a) {
        a = a.getInstance();
        var b = Y(a);
        if (!(b in Tg) && a.fd()) {
            a.register();
            Tg[b] = a;
        }
    }
    function Vg() {
        this.b = {};
    }
    q = Vg.prototype;
    q.$c = !!eval("/*@cc_on!@*/false");
    q.fd = function () {
        return m;
    };
    function $(a, b, c, d) {
        d = Y(a, d);
        var e = u(c, a);
        Pg(d, b, e);
        a.b[c] = e;
    }
    q.oa = function (a, b, c) {
        var d = this.o(a, b);
        if (d && (d = t(d))) {
            var e = eb(arguments, 2);
            db(e, 0, 0, a);
            d.apply(n, e);
        }
    };
    q.o = function (a, b) {
        return S(a, b);
    };
    q.X = function (a) {
        return N(a, Y(this));
    };
    function Y(a, b) {
        return "yt-uix" + (a.U ? "-" + a.U : "") + (b ? "-" + b : "");
    }
    function Wg() {
        this.b = {};
        this.e = {};
    }
    x(Wg, Vg);
    ca(Wg);
    Wg.prototype.U = "animated-thumb";
    Wg.prototype.register = function () {
        $(this, "mouseenter", this.g);
        $(this, "mouseleave", this.i);
    };
    Wg.prototype.g = function (a) {
        R(a, "hover", "true");
        var b = parseInt(this.o(a, "animation-delay"), 10) || 500;
        C(
            u(function () {
                if (this.o(a, "hover") == "true") {
                    R(a, "animation-start", +new Date() + "");
                    Xg(this, a);
                }
            }, this),
            b
        );
    };
    Wg.prototype.i = function (a) {
        Sf(a, "hover");
        var b = parseInt(this.o(a, "animation-start"), 10);
        if (!isNaN(b)) {
            b = {
                duration: new Date() - b,
                v: this.o(a, "video-id")
            };
            b = ue(b);
            pf("animated-thumb-hover", b, h);
            Sf(a, "animation-start");
            if ((a = this.e[la(a)])) {
                a.stop();
            }
        }
    };
    function Xg(a, b) {
        var c = Yg(a, b);
        if (c) {
            if (c.A) {
                c.start();
            } else {
                c.load(function () {
                    c.start();
                });
            }
        }
    }
    function Yg(a, b) {
        var c = a.e[la(b)];
        if (!c) {
            var d = a.o(b, "video-id");
            if (d) {
                c = J(b, Y(a, "storyboard"));
                c = new Lg(b, d, c);
                a.e[la(b)] = c;
            }
        }
        return c;
    }
    function Zg(a, b, c, d, e, f, k) {
        var l;
        var r;
        if ((l = c.offsetParent)) {
            var A = l.tagName == "HTML" || l.tagName == "BODY";
            if (!A || yf(l, "position") != "static") {
                r = Cf(l);
                if (!A) {
                    A =
                        (A = Df(l)) && sc
                            ? -l.scrollLeft
                            : A && (!F || !Gc("8")) && yf(l, "overflowX") != "visible"
                              ? l.scrollWidth - l.clientWidth - l.scrollLeft
                              : l.scrollLeft;
                    r = fc(r, new ec(A, l.scrollTop));
                }
            }
        }
        l = r || new ec();
        r = Mf(a);
        if ((A = Bf(a))) {
            var I = new uf(A.left, A.top, A.right - A.left, A.bottom - A.top);
            var A = Math.max(r.left, I.left);
            var O = Math.min(r.left + r.width, I.left + I.width);
            if (A <= O) {
                var P = Math.max(r.top, I.top);
                var I = Math.min(r.top + r.height, I.top + I.height);
                if (P <= I) {
                    r.left = A;
                    r.top = P;
                    r.width = O - A;
                    r.height = I - P;
                }
            }
        }
        A = Wc(a);
        P = Wc(c);
        if (A.b != P.b) {
            var O = A.b.body;
            var P = P.b.parentWindow || P.b.defaultView;
            var I = new ec(0, 0);
            var Z = Yc(O) ? Yc(O).parentWindow || Yc(O).defaultView : window;
            var Xa = O;
            do {
                var lb = Z == P ? Cf(Xa) : Gf(Xa);
                I.x += lb.x;
                I.y += lb.y;
            } while (Z && Z != P && (Xa = Z.frameElement) && (Z = Z.parent));
            O = fc(I, Cf(O));
            if (F && !Cd(A)) {
                O = fc(O, Dd(A));
            }
            r.left += O.x;
            r.top += O.y;
        }
        a = (b & 4 && Df(a) ? b ^ 2 : b) & -5;
        b = new ec(a & 2 ? r.left + r.width : r.left, a & 1 ? r.top + r.height : r.top);
        b = fc(b, l);
        if (e) {
            b.x += (a & 2 ? -1 : 1) * e.x;
            b.y += (a & 1 ? -1 : 1) * e.y;
        }
        var Ja;
        if (k && (Ja = Bf(c))) {
            Ja.top -= l.y;
            Ja.right -= l.x;
            Ja.bottom -= l.y;
            Ja.left -= l.x;
        }
        return $g(b, c, d, f, Ja, k, h);
    }
    function $g(a, b, c, d, e, f, k) {
        a = a.M();
        var l = 0;
        var r = (c & 4 && Df(b) ? c ^ 2 : c) & -5;
        c = Kf(b);
        k = k ? k.M() : c.M();
        if (d || r != 0) {
            if (r & 2) {
                a.x -= k.width + (d ? d.right : 0);
            } else if (d) {
                a.x += d.left;
            }
            if (r & 1) {
                a.y -= k.height + (d ? d.bottom : 0);
            } else if (d) {
                a.y += d.top;
            }
        }
        if (f) {
            if (e) {
                l = a;
                d = 0;
                if ((f & 65) == 65 && (l.x < e.left || l.x >= e.right)) {
                    f &= -2;
                }
                if ((f & 132) == 132 && (l.y < e.top || l.y >= e.bottom)) {
                    f &= -5;
                }
                if (l.x < e.left && f & 1) {
                    l.x = e.left;
                    d |= 1;
                }
                if (l.x < e.left && l.x + k.width > e.right && f & 16) {
                    k.width = Math.max(k.width - (l.x + k.width - e.right), 0);
                    d |= 4;
                }
                if (l.x + k.width > e.right && f & 1) {
                    l.x = Math.max(e.right - k.width, e.left);
                    d |= 1;
                }
                if (f & 2) {
                    d |= (l.x < e.left ? 16 : 0) | (l.x + k.width > e.right ? 32 : 0);
                }
                if (l.y < e.top && f & 4) {
                    l.y = e.top;
                    d |= 2;
                }
                if (l.y <= e.top && l.y + k.height < e.bottom && f & 32) {
                    k.height = Math.max(k.height - (e.top - l.y), 0);
                    l.y = e.top;
                    d |= 8;
                }
                if (l.y >= e.top && l.y + k.height > e.bottom && f & 32) {
                    k.height = Math.max(k.height - (l.y + k.height - e.bottom), 0);
                    d |= 8;
                }
                if (l.y + k.height > e.bottom && f & 4) {
                    l.y = Math.max(e.bottom - k.height, e.top);
                    d |= 2;
                }
                if (f & 8) {
                    d |= (l.y < e.top ? 64 : 0) | (l.y + k.height > e.bottom ? 128 : 0);
                }
                l = d;
            } else {
                l = 256;
            }
            if (l & 496) {
                return l;
            }
        }
        f = a;
        e = sc && (lc || wc) && Gc("1.9");
        if (f instanceof ec) {
            a = f.x;
            f = f.y;
        } else {
            a = f;
            f = h;
        }
        b.style.left = If(a, e);
        b.style.top = If(f, e);
        if (c != k && !(!c || !k ? 0 : c.width == k.width && c.height == k.height)) {
            a = Cd(Wc(Yc(b)));
            if (F && (!a || !Gc("8"))) {
                c = b.style;
                if (a) {
                    if (F) {
                        a = Of(b, "paddingLeft");
                        e = Of(b, "paddingRight");
                        f = Of(b, "paddingTop");
                        d = Of(b, "paddingBottom");
                        a = new tf(f, e, d, a);
                    } else {
                        a = xf(b, "paddingLeft");
                        e = xf(b, "paddingRight");
                        f = xf(b, "paddingTop");
                        d = xf(b, "paddingBottom");
                        a = new tf(parseFloat(f), parseFloat(e), parseFloat(d), parseFloat(a));
                    }
                    b = Ff(b);
                    c.pixelWidth = k.width - b.left - a.left - a.right - b.right;
                    c.pixelHeight = k.height - b.top - a.top - a.bottom - b.bottom;
                } else {
                    c.pixelWidth = k.width;
                    c.pixelHeight = k.height;
                }
            } else {
                b = b.style;
                if (sc) {
                    b.MozBoxSizing = "border-box";
                } else if (tc) {
                    b.WebkitBoxSizing = "border-box";
                } else {
                    b.boxSizing = "border-box";
                }
                b.width = Math.max(k.width, 0) + "px";
                b.height = Math.max(k.height, 0) + "px";
            }
        }
        return l;
    }
    function ah() {
        this.b = {};
    }
    x(ah, Vg);
    ca(ah);
    q = ah.prototype;
    q.U = "button";
    q.register = function () {
        $(this, "click", this.vh);
        $(this, "keydown", this.uh);
        $(this, "keypress", this.wh);
    };
    q.vh = function (a) {
        if (a && !a.disabled) {
            bh(this, a);
            if (ch(this, a)) {
                var b = ch(this, a);
                var c = N(b.activeButtonNode || b.parentNode, Y(this));
                if (c && c != a) {
                    dh(this, c);
                    C(u(this.ye, this, a), 1);
                } else if (wg(b)) {
                    dh(this, a);
                } else {
                    this.ye(a);
                }
                a.focus();
            }
            this.oa(a, "button-action");
        }
    };
    q.uh = function (a, b, c) {
        if (!c.altKey && !c.ctrlKey && !c.shiftKey && (b = ch(this, a))) {
            var d = function (a) {
                var b = "";
                if (a.tagName) {
                    b = a.tagName.toLowerCase();
                }
                return b == "ul" || b == "table";
            };
            if ((d = d(b) ? b : ud(b, d))) {
                var d = d.tagName.toLowerCase();
                var e;
                if (d == "ul") {
                    e = this.Eh;
                } else if (d == "table") {
                    e = this.Dh;
                }
                if (e) {
                    eh(this, a, b, c, u(e, this));
                }
            }
        }
    };
    function eh(a, b, c, d, e) {
        var f = wg(c);
        var k = d.keyCode == 9;
        if (k || d.keyCode == 32 || d.keyCode == 13) {
            if ((d = fh(a, c))) {
                b = od(d);
                if (b.tagName.toLowerCase() == "a") {
                    window.location = b.href;
                } else {
                    pg(b);
                }
            } else if (k) {
                dh(a, b);
            }
        } else if (f) {
            if (d.keyCode == 27) {
                fh(a, c);
                dh(a, b);
            } else {
                e(b, c, d);
            }
        } else {
            a = J(b, Y(a, "reverse")) ? 38 : 40;
            if (d.keyCode == a) {
                pg(b);
                d.preventDefault();
            }
        }
    }
    q.wh = function (a, b, c) {
        if (!c.altKey && !c.ctrlKey && !c.shiftKey) {
            a = ch(this, a);
            if (wg(a)) {
                c.preventDefault();
            }
        }
    };
    function fh(a, b) {
        var c = Y(a, "menu-item-highlight");
        var d = M(c, b);
        if (d) {
            H(d, c);
        }
        return d;
    }
    function gh(a, b, c) {
        G(c, Y(a, "menu-item-highlight"));
        b.setAttribute("aria-activedescendant", c.getAttribute("id"));
    }
    q.Dh = function (a, b, c) {
        var d = fh(this, b);
        b = ag("table", n, b);
        var e = ag("tr", n, b);
        var e = Zc("td", n, e).length;
        b = Zc("td", n, b);
        d = hh(d, b, e, c);
        if (d != -1) {
            gh(this, a, b[d]);
            c.preventDefault();
        }
    };
    q.Eh = function (a, b, c) {
        if (c.keyCode == 40 || c.keyCode == 38) {
            var d = fh(this, b);
            b = Zc("li", n, b);
            d = hh(d, b, 1, c);
            gh(this, a, b[d]);
            c.preventDefault();
        }
    };
    function hh(a, b, c, d) {
        var e = b.length;
        a = Ma(b, a);
        if (a == -1) {
            if (d.keyCode == 38) {
                a = e - c;
            } else if (d.keyCode == 37 || d.keyCode == 38 || d.keyCode == 40) {
                a = 0;
            }
        } else if (d.keyCode == 39) {
            if (a % c == c - 1) {
                a -= c;
            }
            a += 1;
        } else if (d.keyCode == 37) {
            if (a % c == 0) {
                a += c;
            }
            a -= 1;
        } else if (d.keyCode == 38) {
            if (a < c) {
                a += e;
            }
            a -= c;
        } else if (d.keyCode == 40) {
            if (a >= e - c) {
                a -= e;
            }
            a += c;
        }
        return a;
    }
    function ih(a, b) {
        var c = b.iframeMask;
        if (!c) {
            c = document.createElement("iframe");
            c.src = 'javascript:""';
            c.className = Y(a, "menu-mask");
            b.iframeMask = c;
        }
        return c;
    }
    function jh(a, b) {
        if (a.o(b, "button-menu-root-container")) {
            var c = a.o(b, "button-menu-root-container");
            return N(b, c);
        }
        // backtube: in full screen, only what is inside the full screen element shows
        var d = dg();
        return d && sd(d, b) ? d : document.body;
    }
    q.ye = function (a) {
        if (a) {
            var b = ch(this, a);
            if (b) {
                a.setAttribute("aria-pressed", "true");
                a.setAttribute("aria-expanded", "true");
                b.originalParentNode = b.parentNode;
                b.activeButtonNode = a;
                b.parentNode.removeChild(b);
                var c;
                c = this.o(a, "button-has-sibling-menu") ? a.parentNode : jh(this, a);
                c.appendChild(b);
                b.style.minWidth = a.offsetWidth - 2 + "px";
                var d = ih(this, a);
                if (d) {
                    c.appendChild(d);
                }
                c = N(a, Y(this, "group"));
                d = !!this.o(a, "button-menu-ignore-group");
                c = c && !d ? c : a;
                var d = 5;
                var e = 4;
                var f = Mf(a);
                if (J(a, Y(this, "reverse"))) {
                    d = 4;
                    e = 5;
                    f = f.top + "px";
                    try {
                        b.style.maxHeight = f;
                    } catch (k) {}
                }
                if (J(a, "flip")) {
                    if (J(a, Y(this, "reverse"))) {
                        d = 6;
                        e = 7;
                    } else {
                        d = 7;
                        e = 6;
                    }
                }
                var l;
                if (this.o(a, "button-has-sibling-menu")) {
                    l = Af(c);
                } else if (this.o(a, "button-menu-root-container")) {
                    l = jh(this, a);
                }
                if (F && !Gc("8")) {
                    l = n;
                }
                var r;
                if (l) {
                    r = Mf(l);
                    r = new tf(-r.top, r.left, r.top, -r.left);
                }
                l = new ec(0, 1);
                if (J(a, Y(this, "center-menu"))) {
                    l.x -= Math.round((Kf(b).width - Kf(a).width) / 2);
                }
                if ((f = ih(this, a))) {
                    var A = Kf(b);
                    f.style.width = A.width + "px";
                    f.style.height = A.height + "px";
                    Zg(c, d, f, e, l, r, 65);
                }
                Zg(c, d, b, e, l, r, 65);
                W(b);
                this.oa(a, "button-menu-action", m);
                G(a, Y(this, "active"));
                r = u(this.Xg, this, a);
                b = T(document, "click", r);
                r = T(document, "contextmenu", r);
                R(a, "button-listener", b);
                R(a, "button-context-menu-listener", r);
            }
        }
    };
    function dh(a, b) {
        if (b) {
            var c = ch(a, b);
            if (c) {
                b.setAttribute("aria-pressed", "false");
                b.setAttribute("aria-expanded", "false");
                b.removeAttribute("aria-activedescendant");
                X(c);
                a.oa(b, "button-menu-action", p);
                var d = ih(a, b);
                C(function () {
                    if (d && d.parentNode) {
                        d.parentNode.removeChild(d);
                    }
                    if (c.originalParentNode) {
                        c.parentNode.removeChild(c);
                        c.originalParentNode.appendChild(c);
                        c.originalParentNode = n;
                        c.activeButtonNode = n;
                    }
                }, 1);
            }
            var e = N(b, Y(a, "group"));
            H(b, Y(a, "active"));
            if (e) {
                H(e, Y(a, "group-active"));
            }
            if ((e = a.o(b, "button-listener"))) {
                U(e);
                Sf(b, "button-listener");
            }
            if ((e = a.o(b, "button-context-menu-listener"))) {
                U(e);
                Sf(b, "button-context-menu-listener");
            }
        }
    }
    q.Xg = function (a, b) {
        var c;
        c = b || window.event;
        c = c.target || c.srcElement;
        if (c.nodeType == 3) {
            c = c.parentNode;
        }
        var d = N(c, Y(this));
        if (d) {
            var d = ch(this, d);
            var e = ch(this, a);
            if (d == e) {
                return;
            }
        }
        if (!N(c, Y(this, "menu")) || J(c, Y(this, "menu-item")) || J(c, Y(this, "menu-close"))) {
            dh(this, a);
            if ((d = N(c, Y(this, "menu"))) && this.o(a, "button-menu-indicate-selected")) {
                if ((e = M(Y(this, "content"), a))) {
                    td(e, yd(c));
                }
                e = Y(this, "menu-item-selected");
                if ((d = M(e, d))) {
                    H(d, e);
                }
                G(c.parentNode, e);
            }
        }
    };
    function ch(a, b) {
        if (!b.widgetMenu) {
            var c = a.o(b, "button-menu-id");
            var c = c && K(c);
            var d = Y(a, "menu");
            if (c) {
                G(c, d);
                G(c, Y(a, "menu-external"));
            } else {
                c = M(d, b);
            }
            b.widgetMenu = c;
        }
        return b.widgetMenu;
    }
    function kh(a, b) {
        var c = K(b);
        if (c) {
            var d = Y(a, "toggled");
            var c = L(d, c);
            y(c, function (a) {
                H(a, d);
            });
        }
    }
    function lh(a, b) {
        return J(b, Y(a, "toggled"));
    }
    function bh(a, b) {
        if (a.o(b, "button-toggle")) {
            var c = N(b, Y(a, "group"));
            if (c && a.o(c, "button-toggle-group")) {
                var d = a.o(c, "button-toggle-group");
                var c = L(Y(a), c);
                var e = Y(a, "toggled");
                var f = J(b, e);
                y(c, function (a) {
                    if (a != b || (d == "optional" && f)) {
                        H(a, e);
                    } else {
                        G(b, e);
                    }
                });
            } else {
                Vc(b, Y(a, "toggled"));
            }
        }
    }
    function mh() {
        this.b = {};
    }
    x(mh, Vg);
    ca(mh);
    mh.prototype.U = "char-counter";
    mh.prototype.register = function () {
        $(this, "keydown", this.e, "input");
        $(this, "paste", this.e, "input");
        $(this, "cut", this.e, "input");
    };
    mh.prototype.e = function (a) {
        var b = this.X(a);
        if (b) {
            var c = this.o(b, "count-char-by-size") == "true";
            var d = parseInt(this.o(b, "char-limit"), 10);
            if (!isNaN(d) && !(d <= 0)) {
                C(
                    u(function () {
                        var e = parseInt(a.getAttribute("maxlength"), 10);
                        if (!isNaN(e)) {
                            var f = nh(a, c);
                            if (c) {
                                if (f > e) {
                                    var k = a.value;
                                    var l = k.length;
                                    var r = 0;
                                    var e = f - e;
                                    var f = "";
                                    var A = 0;
                                    do {
                                        f += k[l - r];
                                        A = unescape(encodeURIComponent(f)).length;
                                        r++;
                                    } while (A < e);
                                    a.value = a.value.substring(0, l - r);
                                }
                            } else if (f > e) {
                                a.value = a.value.substring(0, e);
                            }
                        }
                        k = parseInt(this.o(b, "warn-at-chars-remaining"), 10);
                        if (isNaN(k)) {
                            k = 0;
                        }
                        l = d - nh(a, c);
                        Uc(b, Y(this, "maxed-out"), l < k);
                        M(Y(this, "remaining"), b).innerHTML = l;
                    }, this),
                    0
                );
            }
        }
    };
    function nh(a, b) {
        var c = a.value;
        if (b) {
            return unescape(encodeURIComponent(c)).length;
        } else {
            return c.length;
        }
    }
    function oh() {
        this.b = {};
    }
    x(oh, Vg);
    q = oh.prototype;
    q.fd = function () {
        if (this.$c && Ec.indexOf("6") == 0) {
            return p;
        } else {
            return m;
        }
    };
    q.X = function (a) {
        var b = Vg.prototype.X.call(this, a);
        if (!b) {
            return a;
        } else {
            return b;
        }
    };
    q.o = function (a, b) {
        var c = oh.P.o.call(this, a, b);
        if (c) {
            return c;
        }
        if ((c = oh.P.o.call(this, a, "card-config"))) {
            if ((c = t(c)) && c[b]) {
                return c[b];
            }
        }
        return n;
    };
    q.show = function (a) {
        var b = this.X(a);
        if (b) {
            G(b, Y(this, "active"));
            var c = ph(this, a, b);
            if (c) {
                c.cardTargetNode = a;
                c.cardRootNode = b;
                qh(this, a, c);
                var d = Y(this, "card-visible");
                var e = this.o(a, "card-delegate-show") && this.o(b, "card-action");
                this.oa(b, "card-action", a);
                this.g = a;
                X(c);
                C(function () {
                    if (!e) {
                        W(c);
                    }
                    G(c, d);
                }, 10);
            }
        }
    };
    function ph(a, b, c) {
        var d = c || b;
        var e = Y(a, "card");
        var f = e + Vf(d);
        c = K(f);
        var k = rh(a, d);
        if (c) {
            return c;
        }
        c = document.createElement("div");
        c.id = f;
        c.className = e;
        if ((d = a.o(d, "card-class"))) {
            G(c, d);
        }
        d = document.createElement("div");
        d.className = Y(a, "card-border");
        b = a.o(b, "orientation") || "horizontal";
        e = document.createElement("div");
        e.className = "yt-uix-card-border-arrow yt-uix-card-border-arrow-" + b;
        f = document.createElement("div");
        f.className = Y(a, "card-body");
        a = document.createElement("div");
        a.className = "yt-uix-card-body-arrow yt-uix-card-body-arrow-" + b;
        md(k);
        f.appendChild(k);
        d.appendChild(a);
        d.appendChild(f);
        c.appendChild(e);
        c.appendChild(d);
        document.body.appendChild(c);
        return c;
    }
    function qh(a, b, c) {
        var d = a.o(b, "orientation") || "horizontal";
        var e = a.o(b, "position");
        var f = !!a.o(b, "force-position");
        var d = d == "horizontal";
        var k = e == "bottomright" || e == "bottomleft";
        var l = e == "topright" || e == "bottomright";
        var r;
        var A;
        if (l && k) {
            A = 7;
            r = 4;
        } else if (l && !k) {
            A = 6;
            r = 5;
        } else if (!l && k) {
            A = 5;
            r = 6;
        } else {
            A = 4;
            r = 7;
        }
        var I = Df(document.body);
        var e = Df(b);
        if (I != e) {
            A ^= 2;
        }
        var O;
        if (d) {
            e = b.offsetHeight / 2 - 12;
            O = new ec(-12, b.offsetHeight + 6);
        } else {
            e = b.offsetWidth / 2 - 6;
            O = new ec(b.offsetWidth + 6, -12);
        }
        var P = Kf(c);
        var e = Math.min(e, (d ? P.height : P.width) - 24 - 6);
        if (e < 6) {
            e = 6;
            if (d) {
                O.y += 12 - b.offsetHeight / 2;
            } else {
                O.x += 12 - b.offsetWidth / 2;
            }
        }
        var Z = n;
        if (!f) {
            Z = 10;
        }
        P = Y(a, "card-flip");
        a = Y(a, "card-reverse");
        Uc(c, P, l);
        Uc(c, a, k);
        Z = Zg(b, A, c, r, O, n, Z);
        if (!f && Z) {
            if (Z & 48) {
                l = !l;
                A ^= 2;
                r ^= 2;
            }
            if (Z & 192) {
                k = !k;
                A ^= 1;
                r ^= 1;
            }
            Uc(c, P, l);
            Uc(c, a, k);
            Zg(b, A, c, r, O);
        }
        b = M("yt-uix-card-body-arrow", c);
        f = M("yt-uix-card-border-arrow", c);
        d = d ? (k ? "top" : "bottom") : (!I && l) || (I && !l) ? "left" : "right";
        b.setAttribute("style", "");
        f.setAttribute("style", "");
        b.style[d] = e + "px";
        f.style[d] = e + "px";
        k = M("yt-uix-card-arrow", c);
        b = M("yt-uix-card-arrow-background", c);
        if (k && b) {
            c = d == "right" ? Kf(c).width - e - 13 : e + 11;
            e = c / Math.sqrt(2);
            vf(k, "left", c + "px");
            vf(k, "margin-left", "1px");
            vf(b, "margin-left", -e + "px");
            vf(b, "margin-top", e + "px");
        }
    }
    q.hide = function (a) {
        var b = this.X(a);
        if (b && (a = ph(this, a, b))) {
            H(b, Y(this, "active"));
            H(a, Y(this, "card-visible"));
            X(a);
            this.g = n;
            a.cardTargetNode = n;
            a.cardRootNode = n;
        }
    };
    function sh(a) {
        if (a.g) {
            a.hide(a.g);
        }
    }
    function rh(a, b) {
        var c = b.cardContentNode;
        if (!c) {
            var d = Y(a, "content");
            var e = Y(a, "card-content");
            if (!(c = M(d, b))) {
                c = document.createElement("div");
            }
            Tc(c, d, e);
            b.cardContentNode = c;
        }
        return c;
    }
    function th() {
        this.b = {};
        this.e = {};
    }
    x(th, oh);
    ca(th);
    q = th.prototype;
    q.U = "clickcard";
    q.register = function () {
        $(this, "click", this.Ah, "target");
        $(this, "click", this.zh, "close");
    };
    q.Ah = function (a) {
        var b = this.o(a, "card-target");
        a = b ? K(b) : a;
        b = this.X(a);
        if (J(b, Y(this, "active"))) {
            this.hide(a);
            H(b, Y(this, "active"));
        } else {
            this.show(a);
            G(b, Y(this, "active"));
        }
    };
    q.show = function (a) {
        th.P.show.call(this, a);
        var b = this.X(a);
        if (!S(b, "click-outside-persists")) {
            b = la(a);
            if (!this.e[b]) {
                a = T(document, "click", u(this.ug, this, a));
                this.e[b] = a;
            }
        }
    };
    q.hide = function (a) {
        th.P.hide.call(this, a);
        a = la(a);
        var b = this.e[a];
        if (b) {
            U(b);
            this.e[a] = n;
        }
    };
    q.ug = function (a, b) {
        if (!N(b.target, "yt-uix" + (this.U ? "-" + this.U : "") + "-card")) {
            this.hide(a);
        }
    };
    q.zh = function (a) {
        if ((a = N(a, Y(this, "card")))) {
            this.hide(a.cardTargetNode);
        }
    };
    function uh() {
        this.b = {};
    }
    x(uh, Vg);
    ca(uh);
    uh.prototype.U = "close";
    uh.prototype.register = function () {
        $(this, "click", this.e);
    };
    uh.prototype.e = function (a) {
        var b;
        var c = this.o(a, "close-parent-class");
        var d = this.o(a, "close-parent-id");
        if (d) {
            b = K(d);
        } else if (c) {
            b = N(a, c);
        }
        if (b && (X(b), (c = this.o(a, "close-focus-target-id")))) {
            if ((c = K(c))) {
                d = ah.getInstance();
                if (lh(d, c)) {
                    bh(d, c);
                }
                c.focus();
            }
        }
        this.oa(a, "close-callback", b);
    };
    var vh;
    var wh;
    function xh(a) {
        var b;
        var c = window.location.href;
        var d = p;
        var e;
        var f;
        var k;
        var l = p;
        k = K("page");
        var r = J(k, "watch");
        a = a || n;
        if (!a && !r) {
            return n;
        }
        if (a) {
            f = N(a, "context-data-container");
        }
        if (f) {
            d = S(f, "context-open") == "true";
        } else {
            if (r) {
                f = K("watch-context-item-list");
            }
            if (!f) {
                return n;
            }
        }
        var A = L("context-data-item", f);
        if (!A || !A.length) {
            return n;
        }
        if (r) {
            l = m;
            r = K("watch-context-container");
            k = S(r, "context-type");
            if ((r = M("context-back-link", r))) {
                c = r.href;
            }
        } else {
            k = J(k, "search")
                ? "search"
                : J(k, "channel")
                  ? "channel"
                  : J(k, "home")
                    ? "home"
                    : J(k, "feed")
                      ? "feed"
                      : "default";
        }
        f = S(f, "context-subsource");
        if ((r = K("context-source-container"))) {
            e = S(r, "context-source");
            b = S(r, "context-image");
        }
        a = yh(A, a);
        a.image = b;
        a.link = c;
        a.open = d;
        a.source = e;
        a.subsource = f;
        a.type = k;
        a.propagated = l;
        return a;
    }
    function yh(a, b) {
        var c = [];
        var d = 0;
        y(a, function (a, e) {
            var l;
            switch (S(a, "context-item-type")) {
                case "playlist":
                    l = zh(a);
                    break;
                case "video":
                    l = Ah(a);
            }
            if (l) {
                c.push(l);
                if (b && sd(a, b)) {
                    d = e;
                }
            }
        });
        var e = {};
        e.clickindex = d;
        e.items = c;
        return e;
    }
    function zh(a) {
        var b = {
            type: "playlist"
        };
        jb(Bh, function (c, d) {
            b[c] = S(a, d);
        });
        return b;
    }
    function Ah(a) {
        var b = {
            type: "video"
        };
        jb(Ch, function (c, d) {
            b[c] = S(a, d);
        });
        return b;
    }
    var Bh = {
        "context-item-actionuser": "actionuser",
        "context-item-actionuserurl": "actionuserurl",
        "context-item-actionuserthumb": "actionuserthumb",
        "context-item-actionverb": "actionverb",
        "context-item-count": "count",
        "context-item-count-label": "countlabel",
        "context-item-id": "id",
        "context-item-listthumb": "listthumb",
        "context-item-title": "title",
        "context-item-user": "user",
        "context-item-videos": "videos"
    };
    var Ch = {
        "context-item-actionuser": "actionuser",
        "context-item-actionuserthumb": "actionuserthumb",
        "context-item-actionuserurl": "actionuserurl",
        "context-item-actionverb": "actionverb",
        "context-item-id": "id",
        "context-item-time": "time",
        "context-item-title": "title",
        "context-item-user": "user",
        "context-item-videothumb": "videothumb",
        "context-item-views": "views"
    };
    function Dh(a, b) {
        if (a == "videos") {
            return JSON.parse(b);
        } else {
            return b;
        }
    }
    function Eh() {
        this.b = {};
    }
    x(Eh, Vg);
    ca(Eh);
    Eh.prototype.U = "contextlink";
    Eh.prototype.register = function () {
        $(this, "click", this.e);
    };
    Eh.prototype.e = function (a) {
        var b = a.href;
        if (b) {
            var c = he(b);
            if (c == window.location.host || (!c && b.lastIndexOf("/", 0) == 0)) {
                c = je(b);
                if ((c = ke(c))) {
                    c = re(b, "v");
                    if (!c) {
                        var d = (re(b, "video_ids") || "").split(",");
                        if (d && d.length > 1) {
                            b = parseInt(re(b, "index"), 10);
                            c = b > 0 ? d[b] : d[0];
                        }
                        if (!c) {
                            return;
                        }
                    }
                    if ((a = xh(a))) {
                        $e("context-" + c, a, 600);
                    }
                }
            }
        }
    };
    function Fh() {
        this.b = {};
    }
    x(Fh, Vg);
    ca(Fh);
    q = Fh.prototype;
    q.U = "expander";
    q.register = function () {
        $(this, "click", this.Jh, "head");
        $(this, "keypress", this.Kh, "head");
    };
    q.Jh = function (a) {
        Gh(this, a);
    };
    q.Kh = function (a, b, c) {
        if (c && c.keyCode == 13) {
            Gh(this, a);
        }
    };
    function Gh(a, b) {
        var c = a.X(b);
        if (c) {
            Vc(c, Y(a, "collapsed"));
            a.oa(c, "expander-action");
        }
    }
    function Hh(a, b) {
        var c = a.X(b);
        if (c) {
            G(c, Y(a, "collapsed"));
            a.oa(c, "expander-action");
        }
    }
    q.getBodyElement = function (a) {
        return M(Y(this, "body"), a);
    };
    var Ih = RegExp("^[^֑-߿יִ-﷿ﹰ-ﻼ]*[A-Za-zÀ-ÖØ-öø-ʸ̀-֐ࠀ-῿Ⰰ-﬜︀-﹯﻽-￿]");
    var Jh = RegExp("^[^A-Za-zÀ-ÖØ-öø-ʸ̀-֐ࠀ-῿Ⰰ-﬜︀-﹯﻽-￿]*[֑-߿יִ-﷿ﹰ-ﻼ]");
    function Kh() {
        this.b = {};
    }
    x(Kh, Vg);
    ca(Kh);
    q = Kh.prototype;
    q.U = "form-input";
    q.register = function () {
        if (F && !Gc(9)) {
            $(this, "click", this.zc, "checkbox");
            $(this, "keypressed", this.zc, "checkbox");
            $(this, "click", this.ve, "radio");
            $(this, "keypressed", this.ve, "radio");
        }
        if (F && !Gc(10)) {
            $(this, "click", this.bh, "placeholder");
        }
        $(this, "change", this.zc, "checkbox");
        $(this, "blur", this.$g, "select-element");
        $(this, "change", this.ib, "select-element");
        $(this, "keyup", this.ib, "select-element");
        $(this, "focus", this.ah, "select-element");
        $(this, "keyup", this.dd, "text");
        $(this, "keyup", this.dd, "textarea");
        $(this, "keyup", this.dd, "bidi");
        $(this, "click", this.dh, "reset");
    };
    q.zc = function (a) {
        var b = N(a, Y(this, "checkbox-container"));
        if (a.checked && J(b, "partial")) {
            a.checked = p;
            a.b = p;
            H(b, "partial");
        }
        Uc(b, "checked", a.checked);
    };
    q.Sh = function (a) {
        var b = N(a, Y(this, "radio-container"));
        if (b) {
            Uc(b, "checked", a.checked);
        }
    };
    q.ve = function () {
        Lh();
    };
    q.dd = function (a) {
        var b = a.value;
        var c = "";
        if (Jh.test(b)) {
            c = "rtl";
        } else if (Ih.test(b)) {
            c = "ltr";
        }
        a.dir = c;
        if (F && !Gc(10) && (b = N(a, Y(this, "container")))) {
            Uc(b, Y(this, "non-empty"), !!a.value);
        }
    };
    q.bh = function (a) {
        a = N(a, Y(this, "container"));
        if ((a = M(Y(this, "text"), a) || M(Y(this, "textarea"), a))) {
            a.focus();
        }
    };
    q.ah = function (a) {
        var b = N(a, Y(this, "select"));
        G(b, "focused");
        this.ib(a);
    };
    q.$g = function (a) {
        var b = N(a, Y(this, "select"));
        H(b, "focused");
        this.ib(a);
    };
    q.ib = function (a) {
        var b = N(a, Y(this, "select"));
        var b = M(Y(this, "select-value"), b);
        var c = a.options[Math.max(a.selectedIndex, 0)];
        if (c) {
            if (b.innerHTML != "" && c.innerHTML != b.innerHTML) {
                this.oa(a, "onchange-callback");
            }
            b.innerHTML = c.innerHTML;
        }
    };
    q.dh = function () {
        var a = Kh.getInstance();
        var b = L(Y(a, "checkbox"));
        y(b, a.zc, a);
        Lh();
        Mh();
    };
    function Nh() {
        Mh();
    }
    function Lh() {
        var a = Kh.getInstance();
        var b = L(Y(a, "radio"));
        y(b, a.Sh, a);
    }
    function Mh() {
        var a = Kh.getInstance();
        var b = L(Y(a, "select-element"));
        y(b, a.ib, a);
    }
    function Oh() {
        this.b = {};
    }
    x(Oh, oh);
    ca(Oh);
    q = Oh.prototype;
    q.U = "hovercard";
    q.register = function () {
        $(this, "mouseenter", this.mh, "target");
        $(this, "mouseleave", this.oh, "target");
        $(this, "mouseenter", this.nh, "card");
        $(this, "mouseleave", this.ph, "card");
    };
    q.mh = function (a) {
        if (Ph != a) {
            if (Ph) {
                this.hide(Ph);
                Ph = n;
            }
            var b = u(this.show, this, a);
            var c = parseInt(this.o(a, "delay-show"), 10);
            var b = C(b, c > -1 ? c : 200);
            R(a, "card-timer", b.toString());
            Ph = a;
            if (a.alt) {
                R(a, "card-alt", a.alt);
                a.alt = "";
            }
            if (a.title) {
                R(a, "card-title", a.title);
                a.title = "";
            }
        }
    };
    q.oh = function (a) {
        var b = parseInt(this.o(a, "card-timer"), 10);
        Yb(b);
        this.X(a).isCardHidable = m;
        b = parseInt(this.o(a, "delay-hide"), 10);
        C(u(this.Qg, this, a), b > -1 ? b : 200);
        if ((b = this.o(a, "card-alt"))) {
            a.alt = b;
        }
        if ((b = this.o(a, "card-title"))) {
            a.title = b;
        }
    };
    q.Qg = function (a) {
        if (this.X(a).isCardHidable) {
            this.hide(a);
            Ph = n;
        }
    };
    q.nh = function (a) {
        if (a) {
            a.cardRootNode.isCardHidable = p;
        }
    };
    q.ph = function (a) {
        if (a) {
            this.hide(a.cardTargetNode);
        }
    };
    var Ph = n;
    function Qh() {
        this.b = {};
    }
    x(Qh, Vg);
    ca(Qh);
    q = Qh.prototype;
    q.U = "legacy-slider";
    q.register = function () {
        $(this, "click", this.kh, "num");
        $(this, "click", this.lh, "prev");
        $(this, "click", this.jh, "next");
        $(this, "mouseover", this.qh, "ajax-trigger");
    };
    q.kh = function (a) {
        if (a) {
            var b = this.X(a);
            a = parseInt(this.o(a, "slider-num"), 10);
            if (isNaN(a) || a < 0) {
                a = 0;
            }
            this.vc(b, a);
        }
    };
    q.jh = function (a, b, c) {
        if (a) {
            a = this.X(a);
            if (J(a, Y(this, "fluid"))) {
                if (a) {
                    var d = this.getBodyElement(a);
                    b = Rh(this, d);
                    var e = Sh(this, b);
                    var f = e.length > 0;
                    b = parseInt(this.o(a, "slider-offset"), 10);
                    if (isNaN(b) || b > 0) {
                        b = 0;
                    }
                    var k = Th(this, a);
                    if (f) {
                        d = Uh(this, a, e);
                        k = Math.floor(k / d);
                        b = Math.abs(Math.floor(b / d)) - 1;
                        Vh(this, a, (b >= 0 ? b : 0) + k);
                    } else {
                        e = Wh(this, a) ? d.scrollHeight : d.scrollWidth;
                        if (this.$c && document.documentMode < 8) {
                            if (Math.abs(b - k) < e) {
                                b -= k;
                            }
                        } else if (d.offsetWidth < e) {
                            b -= k;
                        }
                        Xh(this, a, b);
                    }
                }
            } else if (a) {
                b = parseInt(this.o(a, "slider-current"), 10);
                if (isNaN(b) || b < 0) {
                    b = 0;
                }
                d = parseInt(this.o(a, "slider-slides"), 10);
                if (isNaN(d) || d < 0) {
                    d = 0;
                }
                b = Math.min(b + 1, d - 1);
                this.vc(a, b);
            }
            c.preventDefault();
        }
    };
    q.lh = function (a, b, c) {
        if (a) {
            a = this.X(a);
            if (J(a, Y(this, "fluid"))) {
                if (a) {
                    b = this.getBodyElement(a);
                    b = Rh(this, b);
                    var d = Sh(this, b);
                    var e = d.length > 0;
                    b = parseInt(this.o(a, "slider-offset"), 10);
                    if (isNaN(b) || b > 0) {
                        b = 0;
                    }
                    var f = Th(this, a);
                    if (e) {
                        d = Uh(this, a, d);
                        f = Math.floor(f / d);
                        b = Math.abs(Math.floor(b / d)) - 1;
                        Vh(this, a, (b >= 0 ? b : 0) - f);
                    } else {
                        b += f;
                        if (b > 0) {
                            b = 0;
                        }
                        Xh(this, a, b);
                    }
                }
            } else if (a) {
                b = parseInt(this.o(a, "slider-current"), 10);
                if (isNaN(b) || b < 0) {
                    b = 0;
                }
                b = Math.max(b - 1, 0);
                this.vc(a, b);
            }
            c.preventDefault();
        }
    };
    q.qh = function (a) {
        if ((a = this.X(a))) {
            var b = Y(this, "ajax-trigger");
            var c = L(b, a);
            y(c, function (a) {
                H(a, b);
            });
            Yh(this, a);
        }
    };
    function Yh(a, b, c) {
        var d = a.o(b, "slider-ajax-url");
        if (d && !a.o(b, "slider-loaded")) {
            R(b, "slider-loaded", "true");
            Q(d, {
                Q: a,
                B: function (a, d) {
                    var k = id(d.slides_html);
                    var l = M(Y(this, "slides"), b);
                    if (l && k) {
                        jd(l, k);
                    }
                    if (c) {
                        c();
                    }
                }
            });
        }
    }
    function Wh(a, b) {
        return J(b, Y(a, "vertical"));
    }
    function Th(a, b) {
        var c = a.getBodyElement(b);
        if (Wh(a, b)) {
            return c.offsetHeight;
        } else {
            return c.offsetWidth;
        }
    }
    q.vc = function (a, b) {
        if (a) {
            if (this.o(a, "slider-ajax-url") && !this.o(a, "slider-loaded")) {
                Yh(this, a, u(this.vc, this, a, b));
            } else {
                Zh(this, a, b);
            }
        }
    };
    function Zh(a, b, c) {
        var d = Zc(n, Y(a, "num"), b);
        var e = Y(a, "num-current");
        var f;
        y(
            d,
            function (a) {
                f = this.o(a, "slider-num") == c;
                Uc(a, e, f);
                if (J(a, "yt-uix-button")) {
                    Uc(a, "yt-uix-button-toggled", f);
                }
            },
            a
        );
        var d = M(Y(a, "slides"), b);
        var k = Wh(a, b);
        if (d) {
            var l = Rh(a, d);
            if (l) {
                var r = c * -1 * (k ? l.offsetHeight : l.offsetWidth) + "px";
                if (k) {
                    d.style.top = r;
                } else if (Df(l)) {
                    d.style.right = r;
                } else {
                    d.style.left = r;
                }
            }
        }
        if ((d = M("yt-uix-pager-current-page", b))) {
            d.innerHTML = c + 1;
        }
        R(b, "slider-current", c + "");
        $h(a, b);
    }
    function $h(a, b) {
        if (b) {
            var c = parseInt(a.o(b, "slider-current"), 10);
            var d = parseInt(a.o(b, "slider-slides"), 10);
            var e = L(Y(a, "next"), b);
            var f = L(Y(a, "prev"), b);
            y(e, function (a) {
                a.disabled = p;
            });
            y(f, function (a) {
                a.disabled = p;
            });
            if (c == 0) {
                y(f, function (a) {
                    a.disabled = m;
                });
            }
            if (c == d - 1) {
                y(e, function (a) {
                    a.disabled = m;
                });
            }
        }
    }
    function Vh(a, b, c) {
        if (b) {
            var d = a.getBodyElement(b);
            var d = Rh(a, d);
            var e = Sh(a, d);
            if (!(e.length <= 0)) {
                if (c >= e.length) {
                    c = e.length - 1;
                }
                var f = parseInt(a.o(b, "slider-offset"), 10);
                if (isNaN(f) || f > 0) {
                    f = 0;
                }
                var d = Th(a, b);
                var k = Uh(a, b, e);
                var f = Math.abs(Math.floor(f / k)) - 1;
                if (c > (f >= 0 ? f : 0)) {
                    var f = Math.floor(d / k);
                    var l = e.length;
                    if (c + f > l) {
                        c = l - f + 1;
                    }
                }
                if (c < 0) {
                    c = 0;
                }
                c = e[c];
                f = Df(b) ? c.offsetLeft - d + k + 10 : (c.offsetLeft - 10) * -1;
                Xh(a, b, f);
            }
        }
    }
    function Xh(a, b, c) {
        if (b) {
            if (isNaN(c)) {
                c = 0;
            }
            var d = a.getBodyElement(b);
            var d = Rh(a, d);
            a = Zc(n, Y(a, "title"), d);
            var e = Df(b) ? "right" : "left";
            d.style[e] = c + "px";
            y(a, function (a) {
                a.style[e] = c * -1 + "px";
            });
            R(b, "slider-offset", c + "");
        }
    }
    q.getBodyElement = function (a) {
        return M(Y(this, "body"), a);
    };
    function Rh(a, b) {
        return M(Y(a, "slide"), b);
    }
    function Sh(a, b) {
        return Zc(n, Y(a, "slide-unit"), b);
    }
    function Uh(a, b, c) {
        if (c.length == 0) {
            return 0;
        }
        a = Wh(a, b);
        b = c[0];
        var d = a ? b.offsetHeight : b.offsetWidth;
        if (c.length > 1) {
            c = c[1];
            d = a ? c.offsetTop - b.offsetHeight : Df(b) ? b.offsetLeft - c.offsetLeft : c.offsetLeft - b.offsetLeft;
        }
        return d;
    }
    function ai(a, b) {
        this.ra = a;
        this.g = p;
        this.e = new Nb();
        V(this.ra, "click", u(this.kg, this), "yt-dialog-dismiss");
        bi(this, "content");
        this.i = b;
    }
    var ci = {
        LOADING: "loading",
        Wh: "content",
        pk: "working"
    };
    function di(a, b) {
        a.e.Z("post-all", b);
    }
    function bi(a, b) {
        var c = M("yt-dialog-fg-content", a.ra);
        var d = [];
        jb(ci, function (a) {
            d.push("yt-dialog-show-" + a);
        });
        Tc(c, d, "yt-dialog-show-" + b);
    }
    q = ai.prototype;
    q.show = function () {
        if (!this.g) {
            ei(this);
            this.g = m;
        }
        if (document.activeElement && document.activeElement != document.body) {
            document.activeElement.blur();
        }
        if (!this.b) {
            this.b = K("yt-dialog-bg");
            if (!this.b) {
                this.b = document.createElement("div");
                this.b.id = "yt-dialog-bg";
                this.b.className = "yt-dialog-bg";
                document.body.appendChild(this.b);
            }
        }
        var a = window;
        var b = a.document;
        var c = 0;
        if (b) {
            var a = bd(a).height;
            var c = b.body;
            var d = b.documentElement;
            if (cd(b) && d.scrollHeight) {
                c = d.scrollHeight != a ? d.scrollHeight : d.offsetHeight;
            } else {
                var b = d.scrollHeight;
                var e = d.offsetHeight;
                if (d.clientHeight != e) {
                    b = c.scrollHeight;
                    e = c.offsetHeight;
                }
                c = b > a ? (b > e ? b : e) : b < e ? b : e;
            }
        }
        this.b.style.height = c + "px";
        W(this.b);
        this.Nd();
        b = fi(this);
        gi(b);
        if (!this.i) {
            T(document, "keydown", u(this.zd, this));
        }
        b = this.ra;
        a = D("player-added", this.Nd, this);
        R(b, "player-ready-pubsub-key", a);
        W(this.ra);
        sh(th.getInstance());
        sh(Oh.getInstance());
    };
    function hi() {
        var a = L("yt-dialog");
        return Pa(a, function (a) {
            return wg(a);
        });
    }
    function ei(a) {
        var b = ah.getInstance();
        a = L(Y(b, "menu"), a.ra);
        y(a, function (a) {
            a = N(a.activeButtonNode || a.parentNode, Y(b));
            R(a, "button-menu-root-container", "yt-dialog-base");
        });
    }
    q.Nd = function () {
        function a(a) {
            Uc(a, "off-screen", !$f(a, c));
        }
        var b = document.getElementsByTagName("object");
        var c = this.ra;
        y(document.getElementsByTagName("embed"), a);
        y(b, a);
    };
    function ii() {
        function a(a) {
            H(a, "off-screen");
        }
        var b = document.getElementsByTagName("object");
        y(document.getElementsByTagName("embed"), a);
        y(b, a);
    }
    function fi(a) {
        var b = Zc("iframe", n, a.ra);
        y(
            b,
            function (a) {
                var b = S(a, "onload");
                if (b && (b = t(b))) {
                    T(a, "load", b);
                }
                if ((b = S(a, "src"))) {
                    a.src = b;
                }
            },
            a
        );
        return bb(b);
    }
    function gi(a) {
        y(document.getElementsByTagName("iframe"), function (b) {
            if (Ma(a, b) == -1) {
                G(b, "iframe-hid");
            }
        });
    }
    function ji() {
        var a = L("iframe-hid");
        y(a, function (a) {
            H(a, "iframe-hid");
        });
    }
    q.kg = function (a) {
        a = a.currentTarget;
        if (!a.disabled) {
            a = S(a, "action") || "";
            ki(this, a);
        }
    };
    function ki(a, b) {
        a.e.K("pre-all");
        a.e.K("pre-" + b);
        X(a.ra);
        sh(th.getInstance());
        sh(Oh.getInstance());
        if (!hi()) {
            X(a.b);
            ii();
            ji();
        }
        if (!a.i) {
            ng(document, "keydown", u(a.zd, a));
        }
        var c = a.ra;
        if (c) {
            var d = S(c, "player-ready-pubsub-key");
            if (d) {
                dc(d);
                Sf(c, "player-ready-pubsub-key");
            }
        }
        a.e.K("post-all");
        a.e.K("post-" + b);
    }
    q.setTitle = function (a) {
        td(M("yt-dialog-title", this.ra), a);
    };
    q.zd = function (a) {
        if (a.keyCode == 27) {
            ki(this, "cancel");
        }
    };
    w("yt.ui.Dialog", ai);
    function li() {
        this.b = {};
    }
    x(li, Vg);
    ca(li);
    q = li.prototype;
    q.Aa = n;
    q.zb = n;
    q.U = "overlay";
    q.register = function () {
        $(this, "click", this.Me, "target");
        $(this, "click", this.hide, "close");
        mi(this);
    };
    q.Me = function (a) {
        if (!this.Aa || !wg(this.Aa.ra)) {
            var b = this.X(a);
            a = ni(b, a);
            if (!b) {
                b = a ? a.overlayParentNode : n;
            }
            if (b && a) {
                var c = !!this.o(b, "disable-shortcuts") || p;
                this.Aa = new ai(a, c);
                this.zb = b;
                var d = M("yt-dialog-fg", a);
                if (d) {
                    var e = this.o(b, "overlay-class") || "";
                    var f = this.o(b, "overlay-style") || "default";
                    var k = this.o(b, "overlay-shape") || "default";
                    G(d, e, Y(this, f), Y(this, k));
                }
                this.Aa.show();
                mi(this);
                if (!c) {
                    c = u(function (a) {
                        if (J(a.target, "yt-dialog-base")) {
                            oi(this);
                        }
                    }, this);
                    a = M("yt-dialog-base", a);
                    T(a, "click", c);
                }
                this.oa(b, "overlay-shown");
                sh(th.getInstance());
            }
        }
    };
    function mi(a) {
        if (!a.e) {
            a.e = D("yt-uix-overlay-hide", pi);
        }
        if (a.Aa) {
            di(a.Aa, function () {
                var a = li.getInstance();
                a.zb = n;
                a.Aa = n;
            });
        }
    }
    function oi(a) {
        if (a.Aa) {
            var b = a.zb;
            ki(a.Aa, "overlayhide");
            a.oa(b, "overlay-hidden");
            a.zb = n;
            a.Aa = n;
        }
    }
    function ni(a, b) {
        var c;
        if (a) {
            if ((c = M("yt-dialog", a))) {
                var d = K("body-container");
                if (d) {
                    d.appendChild(c);
                    a.overlayContentNode = c;
                    c.overlayParentNode = a;
                }
            } else {
                c = a.overlayContentNode;
            }
        } else if (b) {
            c = N(b, "yt-dialog");
        }
        return c;
    }
    function qi() {
        var a = li.getInstance();
        if (a.zb) {
            a = M("yt-dialog-fg-content", a.zb.overlayContentNode);
        } else {
            t: {
                if ((a = L("yt-dialog-fg-content"))) {
                    for (var b = 0; b < a.length; b++) {
                        var c = N(a[b], "yt-dialog");
                        if (wg(c)) {
                            a = a[b];
                            break t;
                        }
                    }
                }
                a = n;
            }
        }
        return a;
    }
    q.hide = function () {
        E("yt-uix-overlay-hide");
    };
    function pi() {
        oi(li.getInstance());
    }
    q.show = function (a) {
        this.Me(a);
    };
    function ri() {
        this.b = {};
    }
    x(ri, Vg);
    ca(ri);
    ri.prototype.U = "redirect-link";
    ri.prototype.register = function () {
        $(this, "click", this.e);
    };
    ri.prototype.e = function (a) {
        if (!S(a, "redirect-href-updated")) {
            R(a, "redirect-href-updated", "true");
            var b = z("XSRF_REDIRECT_TOKEN");
            var c = z("XSRF_FIELD_NAME");
            if (b && c) {
                var d = {};
                d.q = a.href;
                d[c] = b;
                a.href = ve("/redirect", d);
            }
        }
    };
    function si() {
        this.b = {};
    }
    x(si, Vg);
    ca(si);
    q = si.prototype;
    q.U = "scroller";
    q.register = function () {
        $(this, "mouseenter", this.Fh);
        $(this, "mouseleave", this.Gh);
    };
    q.Fh = function (a) {
        var b = T(a, "mousewheel", u(this.Bh, this, a));
        R(a, "scroller-mousewheel-listener", b);
        b = T(a, "scroll", u(this.Ch, this, a));
        R(a, "scroller-scroll-listener", b);
    };
    q.Gh = function (a) {
        U(this.o(a, "scroller-mousewheel-listener") || "");
        R(a, "scroller-mousewheel-listener", "");
        U(this.o(a, "scroller-scroll-listener") || "");
        R(a, "scroller-scroll-listener", "");
    };
    q.Bh = function (a, b) {
        b.preventDefault();
        if (b.wheelDeltaY) {
            a.scrollTop = a.scrollTop + b.wheelDeltaY;
        }
    };
    q.Ch = function (a) {
        this.oa(a, "scroll-action");
    };
    function ti(a) {
        if (!a.length) {
            return 0;
        }
        var b = a[0];
        var c = b.offsetHeight;
        if (a.length > 1) {
            c = a[1].offsetTop - b.offsetTop;
        }
        return c;
    }
    function ui(a, b, c) {
        if (b && !isNaN(c) && !(c < 0)) {
            a = L(Y(a, "scroll-unit"), b);
            if (!(a.length <= 0)) {
                if (c >= a.length) {
                    c = a.length - 1;
                }
                var d = ti(a);
                var e = b.offsetHeight;
                var f = Math.max(Math.floor(b.scrollTop / d), 0);
                if (c > f - 1) {
                    d = Math.floor(e / d);
                    e = a.length;
                    if (c + d > e) {
                        c = e - d + 1;
                    }
                }
                if (c < 0) {
                    c = 0;
                }
                c = a[c].offsetTop;
                if (b && !isNaN(c)) {
                    if (c < 0) {
                        c = 0;
                    }
                    b.scrollTop = c;
                    R(b, "scroller-offset", c + "");
                }
            }
        }
    }
    function vi(a, b) {
        if (!b) {
            return [];
        }
        var c = L(Y(a, "scroll-unit"), b);
        if (c.length <= 0) {
            return [];
        }
        var d = b.scrollTop;
        var e = ti(c);
        var f = b.offsetHeight;
        var k = Math.max(Math.floor(d / e), 0);
        var d = Math.min(Math.ceil((d + f) / e), c.length);
        return eb(bb(c), k, d);
    }
    function wi(a) {
        this.b = a;
    }
    var xi = /\s*;\s*/;
    q = wi.prototype;
    q.set = function (a, b, c, d, e, f) {
        if (/[;=\s]/.test(a)) {
            g(Error('Invalid cookie name "' + a + '"'));
        }
        if (/[;\r\n]/.test(b)) {
            g(Error('Invalid cookie value "' + b + '"'));
        }
        if (!ea(c)) {
            c = -1;
        }
        e = e ? ";domain=" + e : "";
        d = d ? ";path=" + d : "";
        f = f ? ";secure" : "";
        c =
            c < 0
                ? ""
                : c == 0
                  ? ";expires=" + new Date(1970, 1, 1).toUTCString()
                  : ";expires=" + new Date(v() + c * 1000).toUTCString();
        this.b.cookie = a + "=" + b + e + d + c + f;
    };
    q.get = function (a, b) {
        var c = a + "=";
        for (var d = (this.b.cookie || "").split(xi), e = 0, f; (f = d[e]); e++) {
            if (f.lastIndexOf(c, 0) == 0) {
                return f.substr(c.length);
            }
            if (f == a) {
                return "";
            }
        }
        return b;
    };
    q.remove = function (a, b, c) {
        var d = ea(this.get(a));
        this.set(a, "", 0, b, c);
        return d;
    };
    q.Ka = function () {
        return yi(this).keys;
    };
    q.ya = function () {
        return yi(this).qg;
    };
    q.kb = function () {
        if (!this.b.cookie) {
            return 0;
        } else {
            return (this.b.cookie || "").split(xi).length;
        }
    };
    q.clear = function () {
        var a = yi(this).keys;
        for (var b = a.length - 1; b >= 0; b--) {
            this.remove(a[b]);
        }
    };
    function yi(a) {
        a = (a.b.cookie || "").split(xi);
        var b = [];
        var c = [];
        var d;
        for (var e, f = 0; (e = a[f]); f++) {
            d = e.indexOf("=");
            if (d == -1) {
                b.push("");
                c.push(e);
            } else {
                b.push(e.substring(0, d));
                c.push(e.substring(d + 1));
            }
        }
        return {
            keys: b,
            qg: c
        };
    }
    var zi = new wi(document);
    zi.e = 3950;
    function Ai(a, b, c) {
        zi.set("" + a, b, c, "/", "youtube.com");
    }
    function Bi(a, b) {
        return zi.get("" + a, b);
    }
    function Ci(a) {
        zi.remove("" + a, "/", "youtube.com");
    }
    function Di(a, b) {
        var c = he(a);
        if (c == he(window.location.href) || (!c && a.lastIndexOf("/", 0) == 0)) {
            c = je(a);
            if ((c = ke(c))) {
                var d = 0;
                for (var e = 0; e < c.length; ++e) {
                    d = d * 31 + c.charCodeAt(e);
                    d %= 4294967296;
                }
                c = "s_tempdata-" + d;
                d = b ? ue(b) : "";
                Ai(c, d, 5);
            }
        }
    }
    function Ei() {
        this.b = {};
    }
    x(Ei, Vg);
    ca(Ei);
    Ei.prototype.U = "sessionlink";
    Ei.prototype.register = function () {
        $(this, "mousedown", this.e);
        $(this, "click", this.e);
    };
    Ei.prototype.e = function (a) {
        Fi(a);
    };
    function Fi(a) {
        var b = S(a, "sessionlink-target") || a.href;
        if (b) {
            a = S(a, "sessionlink") || "";
            a = se(a);
            Di(b, a);
        }
    }
    function Gi(a) {
        var b = pe(
            "/signin?context=popup",
            "next",
            document.location.protocol + "//" + document.domain + "/post_login"
        );
        var b = pe(b, "feature", "sub_button");
        if ((b = window.open(b, "loginPopup", "width=375,height=440,resizable=yes,scrollbars=yes", m))) {
            var c = D("LOGGED_IN", function (b) {
                dc(z("LOGGED_IN_PUBSUB_KEY"));
                a(b);
            });
            Ub("LOGGED_IN_PUBSUB_KEY", c);
            b.moveTo((screen.width - 375) / 2, (screen.height - 440) / 2);
        }
    }
    w("yt.pubsub.publish", E);
    function Hi() {
        this.b = {};
    }
    x(Hi, Vg);
    ca(Hi);
    q = Hi.prototype;
    q.U = "tooltip";
    q.xc = 0;
    q.register = function () {
        $(this, "mouseover", this.we);
        $(this, "mouseout", this.ed);
        $(this, "click", this.ed);
        $(this, "touchstart", this.gh);
        $(this, "touchend", this.ze);
        $(this, "touchcancel", this.ze);
    };
    q.fd = function () {
        return !this.$c || Ec.indexOf("6") != 0;
    };
    q.we = function (a) {
        if (!this.xc || !(v() - this.xc < 1000)) {
            var b = parseInt(this.o(a, "tooltip-hide-timer"), 10);
            if (b) {
                Sf(a, "tooltip-hide-timer");
                Yb(b);
            }
            var b = u(function () {
                Ii(this, a);
                Sf(a, "tooltip-show-timer");
            }, this);
            var c = parseInt(this.o(a, "tooltip-show-delay"), 10) || 0;
            var b = C(b, c);
            R(a, "tooltip-show-timer", b.toString());
            if (a.title) {
                R(a, "tooltip-text", a.title);
                a.title = "";
            }
        }
    };
    q.ed = function (a) {
        var b = parseInt(this.o(a, "tooltip-show-timer"), 10);
        if (b) {
            Yb(b);
            Sf(a, "tooltip-show-timer");
        }
        b = u(function () {
            if (a) {
                var b = K(Ji(this, a));
                if (b) {
                    Ki(b);
                    md(b);
                    Sf(a, "content-id");
                }
            }
            Sf(a, "tooltip-hide-timer");
        }, this);
        b = C(b, 50);
        R(a, "tooltip-hide-timer", b.toString());
        if ((b = this.o(a, "tooltip-text"))) {
            a.title = b;
        }
    };
    q.gh = function (a, b) {
        this.xc = 0;
        var c = Rg(b, Y(this), n[0].target);
        this.we(c);
    };
    q.ze = function (a, b) {
        this.xc = v();
        var c = Rg(b, Y(this), n[0].target);
        this.ed(c);
    };
    function Li(a, b, c) {
        R(b, "tooltip-text", c);
        a = a.o(b, "content-id");
        if ((a = K(a))) {
            a.innerHTML = c;
        }
    }
    function Ii(a, b) {
        if (b) {
            var c = a.o(b, "tooltip-text") || b.title;
            if (c) {
                var d = K(Ji(a, b));
                if (!d) {
                    d = document.createElement("div");
                    d.id = Ji(a, b);
                    d.className = Y(a, "tip");
                    var e = document.createElement("div");
                    e.className = Y(a, "tip-body");
                    var f = document.createElement("div");
                    f.className = Y(a, "tip-arrow");
                    var k = document.createElement("div");
                    k.className = Y(a, "tip-content");
                    var l = Mi(a, b);
                    var r = Ji(a, b, "content");
                    k.id = r;
                    R(b, "content-id", r);
                    e.appendChild(k);
                    if (l) {
                        d.appendChild(l);
                    }
                    d.appendChild(e);
                    d.appendChild(f);
                    (dg() || document.body).appendChild(d);
                    Li(a, b, c);
                    if ((c = parseInt(a.o(b, "tooltip-max-width"), 10)) && e.offsetWidth > c) {
                        e.style.width = c + "px";
                        G(k, Y(a, "normal-wrap"));
                    }
                    k = J(b, Y(a, "reverse"));
                    if (!Ni(a, b, d, e, l, k)) {
                        Ni(a, b, d, e, l, !k);
                    }
                    var A = Y(a, "tip-visible");
                    C(function () {
                        G(d, A);
                    }, 0);
                }
            }
        }
    }
    function Ni(a, b, c, d, e, f) {
        Uc(c, Y(a, "tip-reverse"), f);
        var k = 0;
        if (f) {
            k = 1;
        }
        var l = Kf(b);
        f = new ec((l.width - 10) / 2, f ? l.height : 0);
        var r = Cf(b);
        $g(new ec(r.x + f.x, r.y + f.y), c, k);
        k = bd(window);
        r = Gf(c);
        c = Kf(d);
        var A = Math.floor(c.width / 2);
        if (e) {
            e.style.left = "3px";
            e.style.height = c.height + "px";
            e.style.width = c.width + "px";
        }
        e = !!(k.height < r.y + l.height);
        l = !!(r.y < l.height);
        f = !!(r.x < A);
        k = !!(k.width < r.x + A);
        r = (c.width + 3) / -2 - -5;
        a = a.o(b, "force-tooltip-direction");
        if (a == "left" || f) {
            r = -5;
        } else if (a == "right" || k) {
            r = 20 - c.width - 3;
        }
        d.style.left = Math.floor(r) + "px";
        return !e && !l;
    }
    function Ji(a, b, c) {
        a = Y(a) + Vf(b);
        if (c) {
            a += "-" + c;
        }
        return a;
    }
    function Mi(a, b) {
        var c = n;
        if (mc && J(b, Y(a, "masked"))) {
            if ((c = K("yt-uix-tooltip-shared-mask"))) {
                c.parentNode.removeChild(c);
                W(c);
            } else {
                c = document.createElement("iframe");
                c.src = 'javascript:""';
                c.id = "yt-uix-tooltip-shared-mask";
                c.className = Y(a, "tip-mask");
            }
        }
        return c;
    }
    function Ki(a) {
        var b = K("yt-uix-tooltip-shared-mask");
        var c =
            b &&
            Bd(
                b,
                function (b) {
                    return b == a;
                },
                p,
                2
            );
        if (b && c) {
            b.parentNode.removeChild(b);
            X(b);
            document.body.appendChild(b);
        }
    }
    function Oi() {
        this.b = {};
        this.e = [];
    }
    x(Oi, Vg);
    ca(Oi);
    Oi.prototype.U = "subscription-button";
    Oi.prototype.register = function () {
        $(this, "click", this.$d);
        this.e.push(
            D("subscription-subscribe-loading", this.Zd, this),
            D("subscription-subscribe-loaded", this.Yd, this),
            D("subscription-unsubscirbe-loading", this.Zd, this),
            D("subscription-unsubscribe-loaded", this.Yd, this),
            D("subscription-subscribe-success", this.yg, this),
            D("subscription-unsubscribe-success", this.zg, this),
            D("subscription-enable-ypc", this.xg, this),
            D("subscription-disable-ypc", this.wg, this)
        );
    };
    var Pi = {
        qe: "hover-enabled",
        Rg: "yt-uix-button-subscribe",
        Sg: "yt-uix-button-subscribed",
        Uh: "ypc-enabled",
        xh: "yt-uix-button-subscription-container",
        yh: "yt-subscription-button-disabled-mask-container"
    };
    var Qi = {
        Vh: "channel-external-id",
        Tg: "subscriber_count_show_when_subscribed",
        Ug: "subscriber_count_tooltip",
        Vg: "subscriber_count_title",
        mk: "href",
        Fe: "is-subscribed",
        nk: "sessionlink",
        Wg: "style-type",
        Ge: "subscription-id",
        ok: "target",
        Yg: "ypc-enabled",
        se: "ypc-item-type",
        re: "ypc-item-id",
        te: "ypc-offers-url"
    };
    q = Oi.prototype;
    q.$d = function (a) {
        var b = this.o(a, "href");
        if (b) {
            a = this.o(a, "target") || "_self";
            window.open(b, a);
        } else if (B("subscription_ajax")) {
            var b = this.o(a, "channel-external-id");
            var c = this.o(a, "sessionlink");
            var d;
            if (this.o(a, "ypc-enabled")) {
                d = this.o(a, Qi.se);
                var e = this.o(a, Qi.re);
                var f = this.o(a, Qi.te);
                d = {
                    itemType: d,
                    itemId: e,
                    offersUrl: f,
                    subscriptionElement: a
                };
            } else {
                d = n;
            }
            if (this.o(a, "is-subscribed")) {
                e = this.o(a, "subscription-id");
                E("subscription-unsubscribe", b, e, d, a, c);
            } else {
                E("subscription-subscribe", b, d, a, c);
            }
        } else {
            Ri(this, a);
        }
    };
    q.Zd = function (a) {
        this.Bb(a, this.De, m);
    };
    q.Yd = function (a) {
        this.Bb(a, this.De, p);
    };
    q.yg = function (a, b) {
        this.Bb(a, this.Ee, m, b);
    };
    q.zg = function (a) {
        this.Bb(a, this.Ee, p);
    };
    q.xg = function (a) {
        this.Bb(a, this.sh);
    };
    q.wg = function (a) {
        this.Bb(a, this.rh);
    };
    q.Ee = function (a, b, c) {
        if (b) {
            R(a, Qi.Fe, "true");
            if (c) {
                R(a, Qi.Ge, c);
            }
        } else {
            Sf(a, Qi.Fe);
            Sf(a, Qi.Ge);
        }
        Si(this, a);
    };
    q.De = function (a, b) {
        var c = N(a, Pi.xh);
        Uc(c, Pi.yh, b);
        a.disabled = b;
    };
    function Si(a, b) {
        var c = a.o(b, Qi.Wg);
        var d = !!a.o(b, "is-subscribed");
        var c = "-" + c;
        var e = Pi.Sg + c;
        Uc(b, Pi.Rg + c, !d);
        Uc(b, e, d);
        if (a.o(b, Qi.Ug) && !a.o(b, Qi.Tg)) {
            c = Y(Hi.getInstance());
            Uc(b, c, !d);
            b.title = d ? "" : a.o(b, Qi.Vg);
        }
        if (d) {
            C(function () {
                G(b, Pi.qe);
            }, 1000);
        } else {
            H(b, Pi.qe);
        }
    }
    q.sh = function (a) {
        var b = !!this.o(a, Qi.se);
        var c = !!this.o(a, Qi.re);
        var d = !!this.o(a, Qi.te);
        if (!this.o(a, "ypc-enabled") && b && c && d) {
            G(a, "ypc-enabled");
            R(a, Qi.Yg, "true");
        }
    };
    q.rh = function (a) {
        if (this.o(a, "ypc-enabled")) {
            H(a, "ypc-enabled");
            Sf(a, "ypc-enabled");
        }
    };
    function Ti(a, b) {
        var c = L(Y(a));
        return Na(
            c,
            function (a) {
                return b == this.o(a, "channel-external-id");
            },
            a
        );
    }
    q.Oh = function (a, b, c) {
        var d = eb(arguments, 2);
        y(
            a,
            function (a) {
                b.apply(this, ab(a, d));
            },
            this
        );
    };
    q.Bb = function (a, b, c) {
        var d = Ti(this, a);
        var d = ab([d], eb(arguments, 1));
        this.Oh.apply(this, d);
    };
    function Ri(a, b) {
        var c = u(function (a) {
            if (a.subscription_ajax) {
                Wb("subscription_ajax", a.subscription_ajax);
            }
            this.$d(b);
        }, a);
        Gi(c);
    }
    function Ui(a, b, c) {
        window.location = ve(a, b || {}) + (c || "");
    }
    function Vi(a, b) {
        var c = b || {};
        c.target = c.target || a.target || "YouTube";
        c.width = c.width || 600;
        c.height = c.height || 600;
        var d = c;
        if (!d) {
            d = {};
        }
        var e = window;
        var c = typeof a.href != "undefined" ? a.href : String(a);
        var f = d.target || a.target;
        var k = [];
        var l;
        for (l in d) {
            switch (l) {
                case "width":
                case "height":
                case "top":
                case "left":
                    k.push(l + "=" + d[l]);
                    break;
                case "target":
                case "noreferrer":
                    break;
                default:
                    k.push(l + "=" + (d[l] ? 1 : 0));
            }
        }
        l = k.join(",");
        if (d.noreferrer) {
            if ((d = e.open("", f, l))) {
                if (F && c.indexOf(";") != -1) {
                    c = "'" + c.replace(/'/g, "%27") + "'";
                }
                d.opener = n;
                c = wa(c);
                d.document.write('<META HTTP-EQUIV="refresh" content="0; url=' + c + '">');
                d.document.close();
            }
        } else {
            d = e.open(c, f, l);
        }
        c = d;
        if (!c) {
            return n;
        }
        if (!c.opener) {
            c.opener = window;
        }
        c.focus();
        return c;
    }
    function Wi() {
        this.b = {};
    }
    x(Wi, Vg);
    ca(Wi);
    Wi.prototype.U = "tile";
    Wi.prototype.register = function () {
        $(this, "click", this.e);
    };
    Wi.prototype.e = function (a, b, c) {
        if (!Ad(c.target, "a") && !Ad(c.target, "button") && (a = M(Y(this, "link"), a))) {
            if (F && !Gc(9)) {
                a.click();
            } else {
                if (J(a, "yt-uix-sessionlink")) {
                    Fi(a);
                }
                Ui(a.href);
            }
        }
    };
    function Xi() {
        var a = Bi("PREF");
        if (a) {
            for (var a = unescape(a).split("&"), b = 0; b < a.length; b++) {
                var c = a[b].split("=");
                var d = c[0];
                if ((c = c[1])) {
                    Yi[d] = c.toString();
                }
            }
        }
    }
    ca(Xi);
    var Yi = t("yt.prefs.UserPrefs.prefs_") || {};
    w("yt.prefs.UserPrefs.prefs_", Yi);
    function Zi(a) {
        if (/^f([1-9][0-9]*)$/.test(a)) {
            g("ExpectedRegexMatch: " + a);
        }
    }
    function $i(a) {
        if (!/^\w+$/.test(a)) {
            g("ExpectedRegexMismatch: " + a);
        }
    }
    function aj(a) {
        a = Yi[a] !== h ? Yi[a].toString() : n;
        if (a != n && /^[A-Fa-f0-9]+$/.test(a)) {
            return parseInt(a, 16);
        } else {
            return n;
        }
    }
    Xi.prototype.get = function (a, b) {
        $i(a);
        Zi(a);
        var c = Yi[a] !== h ? Yi[a].toString() : n;
        if (c != n) {
            return c;
        } else if (b) {
            return b;
        } else {
            return "";
        }
    };
    Xi.prototype.set = function (a, b) {
        $i(a);
        Zi(a);
        if (b == n) {
            g("ExpectedNotNull");
        }
        Yi[a] = b.toString();
    };
    function bj(a, b) {
        return !!((aj("f" + (Math.floor(b / 31) + 1)) || 0) & (1 << (b % 31)));
    }
    function cj(a, b) {
        var c = "f" + (Math.floor(a / 31) + 1);
        var d = 1 << (a % 31);
        var e = aj(c) || 0;
        var e = b ? e | d : e & ~d;
        if (e == 0) {
            delete Yi[c];
        } else {
            d = e.toString(16);
            Yi[c] = d.toString();
        }
    }
    Xi.prototype.remove = function (a) {
        $i(a);
        Zi(a);
        delete Yi[a];
    };
    function dj() {
        var a = [];
        var b;
        for (b in Yi) {
            a.push(b + "=" + escape(Yi[b]));
        }
        Ai("PREF", a.join("&"), 315360000);
    }
    Xi.prototype.clear = function () {
        Yi = {};
    };
    var ej = {
        Ej: 0,
        pi: 1,
        je: 2,
        fj: 3,
        qi: 4,
        fk: 5,
        hk: 6,
        ek: 7,
        ck: 8,
        dk: 9,
        gk: 10,
        bk: 11,
        Lj: 12,
        Kj: 13,
        Jj: 14,
        Oi: 15,
        sj: 16,
        vj: 17,
        wj: 18,
        uj: 19,
        tj: 20,
        Mj: 21,
        wi: 22,
        ak: 23,
        vi: 24,
        Yh: 25,
        xi: 26,
        Mi: 27,
        Hj: 28,
        ti: 29,
        Gj: 30,
        Tj: 31,
        Sj: 32,
        Ji: 33,
        Qj: 34,
        Nj: 35,
        Oj: 36,
        Pj: 37,
        Rj: 38,
        gj: 39,
        zj: 40,
        Zh: 41,
        yj: 42,
        ai: 43,
        ie: 44,
        zi: 45,
        pj: 46,
        Vj: 47,
        ik: 48,
        jk: 49,
        lk: 50,
        Ij: 51,
        ji: 52,
        li: 53,
        qj: 54,
        bj: 55,
        yi: 56,
        Fj: 57,
        Cj: 58,
        Li: 59,
        mj: 60,
        cj: 61,
        hj: 62,
        $h: 63,
        Yj: 64,
        di: 65,
        bi: 66,
        ij: 67,
        oi: 68,
        Ei: 69,
        Wi: 70,
        nj: 71,
        Ni: 72,
        Dj: 73,
        jj: 74,
        ke: 75,
        Lh: 76,
        xj: 77,
        Fi: 78,
        Wj: 79,
        dj: 80,
        ki: 81,
        lj: 82,
        Xi: 83,
        Zi: 84,
        Yi: 85,
        $i: 86,
        aj: 87,
        fi: 88,
        Xh: 89,
        gi: 90,
        rj: 91,
        oj: 92,
        ni: 93,
        kk: 94,
        Ii: 95,
        Hi: 96,
        Ki: 97,
        ej: 98,
        Ai: 99,
        kj: 100,
        Qi: 101,
        Pi: 102,
        Si: 103,
        Ti: 104,
        Ri: 105,
        Xj: 106,
        Mh: 107,
        Gi: 108,
        Bj: 109,
        Nh: 110,
        Ui: 111,
        Vi: 112,
        Aj: 113,
        ri: 114,
        $j: 115,
        Zj: 116,
        Uj: 117,
        mi: 118,
        He: 119,
        Bi: 120,
        Di: 121,
        ci: 122,
        hi: 123,
        Ci: 124,
        ii: 125
    };
    function fj(a) {
        var b = n;
        if ("transition" in a.style) {
            b = "transition-duration";
        } else if ("webkitTransition" in a.style) {
            b = "-webkit-transition-duration";
        } else if ("MozTransition" in a.style) {
            b = "-moz-transition-duration";
        } else if ("OTransition" in a.style) {
            b = "-o-transition-duration";
        } else if ("msTransition" in a.style) {
            b = "-ms-transition-duration";
        }
        a = b
            ? (document.defaultView
                  ? document.defaultView.getComputedStyle(a, n)
                  : document.parentWindow.getComputedStyle(a, n)
              ).getPropertyValue(b)
            : "0";
        return parseFloat(a) * 1000;
    }
    var gj = {};
    var hj = {};
    function ij(a, b) {
        a = K(a);
        var c = b || la(a);
        var d = gj[c];
        if (d) {
            gj[c] = Na(d, function (b) {
                return b[0] != a;
            });
        }
    }
    function jj(a) {
        if (a in gj && !hj[a]) {
            y(gj[a], function (a) {
                var c = a[0];
                a = a[1];
                if (c && c.tagName == "IMG") {
                    c.onload = "";
                    c.src = a;
                }
            });
            gj[a] = [];
            hj[a] = m;
        }
    }
    function kj() {
        var a;
        if (!(a = t("ytcsi.data_"))) {
            a = {
                tick: {},
                info: {}
            };
            w("ytcsi.data_", a);
        }
        return a;
    }
    var lj;
    var mj;
    var nj = 0;
    var oj = 0;
    var pj = 0;
    var qj = p;
    var rj = [];
    function sj() {
        oj = z("THUMB_DELAY_LOAD_BUFFER") || 0;
        rj.push(D("page-init", tj));
        rj.push(D("page-resize", uj));
        rj.push(D("page-scroll", vj));
    }
    function wj() {
        qj = p;
        pj = nj = oj = 0;
        mj = lj = n;
        dc(rj);
        rj = [];
    }
    function tj(a, b) {
        qj = m;
        lj = b;
        mj = a;
        nj = b.y + a.height + oj;
        xj();
        if (z("MEASURE_THUMBNAIL_DELAY_LOAD")) {
            kj().tick.tdl = v();
        }
    }
    function uj(a) {
        mj = a;
        if (lj) {
            yj(lj.y + a.height + oj);
        }
    }
    function vj(a) {
        lj = a;
        if (mj) {
            yj(a.y + mj.height + oj);
        }
    }
    function yj(a) {
        var b = pj;
        var c = Math.abs(b - a);
        if (!b || c >= 400) {
            c = zj(a);
            for (b = zj(b); b < c;) {
                jj("thumb-group-" + c);
                c--;
            }
            pj = a;
        }
    }
    function Aj(a) {
        Bj(function (a, c) {
            var d = S(a, "group-key");
            if (d) {
                ij(a, d);
                Sf(a, "group-key");
            }
            a.src = c;
        }, a);
    }
    function xj(a, b) {
        Cj(a, b);
        if (mj && lj) {
            for (var c = zj(lj.y + mj.height + oj); c >= 0; c--) {
                jj("thumb-group-" + c);
            }
        }
    }
    function Cj(a, b) {
        if (qj) {
            Bj(function (a, d) {
                var e = S(a, "group-key");
                if (!S(a, "thumb-manual") && (!e || !!b)) {
                    if (e) {
                        ij(a, e);
                    }
                    var e = "thumb-group-" + zj(zg(a).y);
                    var f;
                    f = K(a);
                    var k = e || la(f);
                    if (!(k in gj)) {
                        gj[k] = [];
                    }
                    gj[k].push([f, d]);
                    hj[k] = p;
                    R(a, "group-key", e);
                }
            }, a);
        }
    }
    function Bj(a, b) {
        var c = Zc("img", n, b);
        y(c, function (b) {
            var c = S(b, "thumb");
            if (c) {
                a.call(s, b, c);
            }
        });
    }
    function zj(a) {
        return Math.ceil(Math.max(0, a - nj) / 400);
    }
    function Dj(a) {
        if (!a.metaKey && !a.ctrlKey) {
            var b = a.target;
            if (b.tagName != "INPUT" && b.tagName != "TEXTAREA" && b.tagName != "SELECT" && b.tagName != "EMBED") {
                switch (a.keyCode) {
                    case 78:
                        if (a.shiftKey) {
                            E("player-shortcut-next");
                        }
                        break;
                    case 80:
                        if (a.shiftKey) {
                            E("player-shortcut-prev");
                        }
                        break;
                    case 106:
                        E("player-shortcut-rewind");
                        break;
                    case 108:
                        E("player-shortcut-fast-forward");
                        break;
                    case 107:
                        E("player-shortcut-play-pause");
                }
            }
        }
    }
    function Ej() {
        if ((Fj = K("playlist"))) {
            Gj.push(T(K("watch7-playlist-bar-autoplay-button"), "click", Hj));
            Gj.push(T(K("watch7-playlist-scrollfloater-autoplay-toggle"), "click", Ij));
            Gj.push(T(K("watch7-playlist-bar-shuffle-button"), "click", Jj));
            Gj.push(T(K("watch7-playlist-bar-toggle-button"), "click", Kj));
            Gj.push(
                T(K("watch7-playlist-bar-next-button"), "click", function (a) {
                    mg(a, "bf_next");
                })
            );
            Gj.push(
                T(K("watch7-playlist-bar-prev-button"), "click", function (a) {
                    mg(a, "bf_prev");
                })
            );
            var a = K("watch7-playlist-tray");
            Gj.push(kg(a));
            Gj.push(V(a, "click", Lj, "yt-uix-button-playlist-remove-item"));
            Mj.push(D("navigate", Nj));
            Mj.push(D("page-scroll", Oj));
            Mj.push(D("player-ready", Pj));
            Mj.push(D("player-state-change", Qj));
            Mj.push(D("player-error", Rj));
            Mj.push(D("player-shortcut-next", Sj));
            Mj.push(D("player-shortcut-prev", Tj));
            if (z("SKIP_TO_NEXT_VIDEO")) {
                Uj(5);
            }
            Vj = zg(K("watch7-content")).y;
            Wj();
            Xj();
        }
    }
    function Yj(a, b) {
        if (b) {
            var c = K("watch7-playlist-bar-autoplay-button");
            if (!lh(ah.getInstance(), c) || Zj) {
                return;
            }
        }
        c = K("watch7-playlist-bar-next-button");
        ak(c.href, a || "bf_next", b);
        if (window.yt.spf) {
            t("spf.navigate")(c.href);
        } else {
            Ui(c.href);
        }
    }
    function Xj() {
        var a = K("watch7-playlist-tray");
        var a = vi(si.getInstance(), a);
        y(a, function (a) {
            Aj(a);
        });
    }
    function Pj(a) {
        var b = z("LIST_END_TIME");
        if (!b) {
            b = a.getDuration();
        }
        for (var c = 5; c > 0; c--) {
            a.addCueRange("NEAR_END" + c, b - c, b - c + 1);
        }
        a.addEventListener("onCueRangeEnter", bk);
    }
    function bk(a) {
        if (a.slice(0, -1) == "NEAR_END") {
            ck();
            a = parseInt(a.slice(-1), 10);
            dk(a);
        }
    }
    function Uj(a, b) {
        var c = b || "mr_meh";
        ck();
        if (ek) {
            fk = C(function () {
                Uj(a, c);
            }, 1000);
        } else {
            dk(a);
            if (a == 0) {
                Yj(c, m);
            } else {
                fk = C(function () {
                    Uj(a - 1, c);
                }, 1000);
            }
        }
    }
    function gk() {
        var a = K("watch7-playlist-data");
        return !!a && S(a, "shareable") != "False";
    }
    function Hj() {
        var a = K("watch7-playlist-bar-autoplay-button");
        var a = lh(ah.getInstance(), a);
        Xi.getInstance();
        cj(ej.Lh, a);
        dj();
        Ub("LIST_AUTO_PLAY_ON", !a);
    }
    function Ij() {
        var a = z("PLAYER_REFERENCE");
        if (a && a.getPlayerState) {
            if (a.getPlayerState() == 1) {
                a.pauseVideo();
            } else {
                a.playVideo();
            }
        } else {
            Vc(Fj, "paused");
            ek = !ek;
        }
    }
    function Jj() {
        var a = K("watch7-playlist-tray");
        var b = bb(a.getElementsByTagName("li"));
        var c = K("watch7-playlist-bar-shuffle-button");
        if (lh(ah.getInstance(), c)) {
            b = hk(b);
            Ub("SHUFFLE_VALUE", 0);
        } else {
            c = ik(b);
            b = jk(b, c);
        }
        kd(a);
        y(b, function (b) {
            a.appendChild(b);
        });
        c = z("SHUFFLE_VALUE");
        kk(b, c);
        Wj();
        Xj();
    }
    function Kj() {
        if (!Vc(K("player"), "watch-playlist-collapsed")) {
            var a = fj(K("watch7-playlist-tray-container"));
            C(Xj, a);
        }
    }
    function mg(a, b) {
        var c = a.currentTarget.href;
        var d = b || "BFa";
        var e = {};
        var f = z("SHUFFLE_VALUE");
        if (f) {
            e.shuffle = f;
        } else if (c.indexOf("shuffle=") != -1) {
            e.shuffle = 0;
        }
        if (e) {
            c = xe(c, e);
        }
        a.currentTarget.href = c;
        ak(c, d);
    }
    function Lj(a) {
        var b = K("watch7-playlist-data");
        var c = N(a.currentTarget, "video-list-item");
        if (b && c) {
            var d = K("watch7-playlist-tray");
            G(d, "playlist-editing-locked");
            a = S(b, "full-list-id");
            var b = S(c, "video-id");
            var e = S(c, "index");
            Q("/addto_ajax?action_delete_from_playlist=1", {
                format: "XML",
                method: "POST",
                G: {
                    video_ids: b,
                    session_token: B("addto_ajax") || "",
                    playlist_id: a,
                    index: e - 1
                },
                B: function () {
                    md(c);
                    var a = Zc("li", "video-list-item", d);
                    var b = 1;
                    var e = 0;
                    y(a, function (a) {
                        if (J(a, "playlist-bar-item-playing")) {
                            e = b;
                        } else {
                            var c = Zc("span", "count", a);
                            if (c && c[0]) {
                                c[0].innerHTML = b;
                            }
                        }
                        R(a, "index", b);
                        b += 1;
                    });
                    K("watch7-playlist-current-index").innerHTML = e;
                    K("watch7-playlist-length").innerHTML = b - 1;
                    kk(a, z("SHUFFLE_VALUE"));
                },
                ka: function () {
                    H(d, "playlist-editing-locked");
                }
            });
        }
    }
    function Qj(a) {
        if (a == 0) {
            Yj("autoplay", m);
        }
        if (lk) {
            if (a == 2) {
                G(Fj, "paused");
            } else if (a == 1) {
                H(Fj, "paused");
            }
        }
    }
    function Rj(a) {
        switch (a) {
            case 5:
                Uj(5, "html5_ns");
        }
    }
    function Sj() {
        Yj("keys");
    }
    function Tj() {
        var a = K("watch7-playlist-bar-prev-button");
        ak(a.href, "keys");
        if (window.yt.spf) {
            t("spf.navigate")(a.href);
        } else {
            Ui(a.href);
        }
    }
    function Oj(a) {
        if (lk) {
            if (a.y > Vj) {
                G(Fj, "scrolled");
            } else if (a.y < Vj - 50) {
                H(Fj, "scrolled");
            }
        }
    }
    function Nj() {
        Zj = m;
    }
    function jk(a, b) {
        function c(a) {
            var c = 0;
            var d = [];
            for (a = a.split(""); a.length;) {
                var c = (b + c) % a.length;
                var e = a[c];
                Za(a, c);
                d.push(e);
            }
            return d.join("");
        }
        fb(a, function (a, b) {
            var d = S(a, "video-id");
            var e = S(b, "video-id");
            return c(d).localeCompare(c(e));
        });
        var d = b >> 8;
        var e =
            Sa(a, function (a) {
                a = S(a, "index");
                return d == a;
            }) || 0;
        if (e > 0) {
            a = eb(a, e).concat(eb(a, 0, e));
        }
        return a;
    }
    function hk(a) {
        fb(a, function (a, c) {
            var d = parseInt(S(a, "index"), 10);
            var e = parseInt(S(c, "index"), 10);
            return d - e;
        });
        return a;
    }
    function ik(a) {
        var b = z("SHUFFLE_VALUE");
        if (!b) {
            var c = 0;
            y(a, function (a) {
                if (J(a, "playlist-bar-item-playing")) {
                    c = S(a, "index");
                }
            });
            b = (c << 8) + Math.floor(Math.random() * 256);
            Ub("SHUFFLE_VALUE", b);
        }
        return b;
    }
    function kk(a, b) {
        var c = n;
        y(a, function (a) {
            if (J(a, "playlist-bar-item-playing")) {
                c = a;
            }
        });
        if (c) {
            var d = c.nextElementSibling != h ? c.nextElementSibling : pd(c.nextSibling, m);
            if (!d) {
                d = a[0];
            }
            var e = c.previousElementSibling != h ? c.previousElementSibling : pd(c.previousSibling, p);
            if (!e) {
                e = a[a.length - 1];
            }
            var f = K("watch7-playlist-bar-next-button");
            var k = K("watch7-playlist-bar-prev-button");
            if (f && d) {
                d = {
                    v: S(d, "video-id")
                };
                if (b) {
                    d.shuffle = b;
                } else if (f.href.indexOf("shuffle=") != -1) {
                    d.shuffle = 0;
                }
                f.href = xe(f.href, d);
            }
            if (k && e) {
                d = {
                    v: S(e, "video-id")
                };
                if (b) {
                    d.shuffle = b;
                } else if (k.href.indexOf("shuffle=") != -1) {
                    d.shuffle = 0;
                }
                k.href = xe(k.href, d);
            }
        }
    }
    function ak(a, b, c) {
        var d = z("EVENT_ID");
        if (d) {
            d = {
                ei: d
            };
            if (b) {
                d.feature = b;
            }
            if ((b = z("SHUFFLE_VALUE"))) {
                d.shuffle = b;
            }
            if (c) {
                d.playnext = z("LIST_AUTO_PLAY_VALUE");
            }
            Di(a, d);
        }
        if ((a = re(a, "v"))) {
            if ((c = xh())) {
                $e("context-" + a, c, 600);
            }
        }
    }
    function dk(a) {
        R(Fj, "autoplay-countdown", a);
    }
    function Wj() {
        var a = K("watch7-playlist-tray");
        var b = M("playlist-bar-item-playing", a);
        if (b) {
            var c = si.getInstance();
            if (a && b) {
                var d = L(Y(c, "scroll-unit"), a);
                var b = Ma(d, b);
                if (b >= 0) {
                    ui(c, a, b);
                }
            }
        }
    }
    function ck() {
        if (lk != m) {
            var a = K("watch7-playlist-bar-autoplay-button");
            if (lh(ah.getInstance(), a)) {
                lk = m;
                Uc(Fj, "playlist-floating", m);
                var b = document;
                var a = b.body;
                var b = b.documentElement;
                Oj(new ec(a.scrollLeft || b.scrollLeft, a.scrollTop || b.scrollTop));
            }
        }
    }
    var Gj = [];
    var Mj = [];
    var lk = p;
    var ek = p;
    var Zj = p;
    var Vj = n;
    var Fj = n;
    var fk = n;
    function mk(a) {
        var b = 0;
        if (a.indexOf("h") != -1) {
            a = a.split("h");
            b = a[0] * 3600;
            a = a[1];
        }
        if (a.indexOf("m") != -1) {
            a = a.split("m");
            b = a[0] * 60 + b;
            a = a[1];
        }
        if (a.indexOf("s") != -1) {
            a = a.split("s");
            b = a[0] * 1 + b;
        } else {
            b = a * 1 + b;
        }
        return b;
    }
    function nk() {
        var a = M("yt-uix-button-toggled", K("action-panel-share"));
        if (gk() && a) {
            return S(a, "video-id");
        } else {
            return z("VIDEO_ID");
        }
    }
    function ok() {
        var a = n;
        if (gk()) {
            var b = K("share-with-playlist");
            if (!b || (b && b.checked)) {
                a = (a = K("watch7-playlist-data")) ? S(a, "full-list-id") : "";
            }
        }
        return a;
    }
    function pk() {
        return z("PLAYER_REFERENCE");
    }
    function qk(a) {
        var b = 0;
        var c = pk();
        if (c && c.pauseVideo) {
            c.pauseVideo();
            b = c.getCurrentTime();
        }
        b = Math.floor(b);
        c = Math.floor(b / 60);
        Q("/watch_ajax", {
            method: "GET",
            H: {
                action_get_report_video_component: 1,
                video_id: z("VIDEO_ID"),
                t_mins: c,
                t_secs: b - c * 60
            },
            B: function (b, c) {
                a(c.report_html, m);
            },
            onError: function () {
                a(n, p);
            }
        });
    }
    function rk(a) {
        Q("/insight_ajax", {
            format: "XML",
            method: "GET",
            H: {
                action_get_statistics_and_data: 1,
                v: z("VIDEO_ID")
            },
            B: function (b, c) {
                a(c.html_content, m);
            },
            onError: function () {
                a(n, p);
            }
        });
    }
    function sk(a) {
        if (S(a, "loaded") != "true") {
            R(a, "loaded", "true");
            Q("/watch_ajax", {
                format: "XML",
                H: {
                    action_get_video_attributions_component: 1,
                    v: z("VIDEO_ID")
                },
                B: function (b, c) {
                    a.innerHTML = c.html_content;
                }
            });
        }
    }
    function tk(a, b) {
        this.b = new ai(a, m);
        this.j = b;
        this.k = this.i = this.e = this.Y = "";
    }
    var uk = [];
    var vk = [];
    var wk = n;
    function xk() {
        uk.push(D("SHOW-FEED-PRIVACY-COMMENT-DIALOG", yk));
        uk.push(D("SHOW-FEED-PRIVACY-FAVORITE-DIALOG", zk));
        uk.push(D("SHOW-FEED-PRIVACY-LIKE-DIALOG", Ak));
        uk.push(D("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", Bk));
        uk.push(D("SHOW-FEED-PRIVACY-SUBSCRIBE-DIALOG", Ck));
    }
    function Dk(a, b, c, d, e) {
        var f = K("feed-privacy-lb");
        if (f) {
            wk = new tk(f, a);
            wk.Y = b || "";
            wk.k = c || "";
            wk.e = d || "";
            wk.i = e || "";
            a = wk;
            Jb(z("FEED_PRIVACY_CSS_URL"));
            Ek(a, n, {
                channel_id: a.e,
                setting_type: a.j,
                time_created: a.k,
                playlist_id: a.i,
                video_id: a.Y
            });
        }
    }
    function Ck(a) {
        Dk("SUBSCRIPTIONS", h, h, a);
    }
    function yk(a, b) {
        Dk("COMMENTS", a, b);
    }
    function Ak(a) {
        Dk("LIKES", a);
    }
    function zk(a) {
        Dk("FAVORITES", a);
    }
    function Bk(a, b) {
        Dk("PLAYLISTS", a, h, h, b);
    }
    function Fk() {
        dc(uk);
        uk = [];
        U(vk);
        vk = [];
    }
    function Ek(a, b, c) {
        b = b || {};
        c = c || {};
        c.session_token = B("feed_privacy_ajax");
        a = {
            method: "POST",
            format: "XML",
            H: b,
            G: c,
            B: u(a.D, a),
            onError: u(a.A, a)
        };
        Q("/feed_privacy_ajax", a);
    }
    tk.prototype.D = function (a) {
        var b = Fe(a);
        a = Ie(b, "invalid_request");
        var c = Ie(b, "missing_setting_type");
        var d = Ie(b, "already_seen_dialog");
        if (!a && !c && !d) {
            a = K("feed-privacy-dialog");
            c = pk();
            if ((d = Ie(b, "success_message"))) {
                var e = K("alerts");
                var b = Ie(b, "alert_template");
                var f = document.createElement("div");
                f.innerHTML = b;
                b = od(f);
                if (e) {
                    b.removeAttribute("id");
                    H(b, "yt-alert-warn");
                    G(b, "yt-alert-success");
                    var f = M("yt-alert-message", b);
                    var k = M("yt-alert-content", b);
                    (f || k).innerHTML = d;
                    e.appendChild(b);
                    W(b);
                }
                for (var l in gg) {
                    if (gg[l][0] == a) {
                        U(l);
                    }
                }
                window.scroll(0, 0);
                ki(this.b, "cancel");
                if (c && c.playVideo) {
                    c.playVideo();
                }
            } else {
                if (c && c.pauseVideo) {
                    c.pauseVideo();
                }
                a.innerHTML = Ie(b, "html_content");
                vk.push(V(a, "click", u(this.g, this, p), "make-activity-public-button"));
                vk.push(V(a, "click", u(this.g, this, m), "make-activity-private-button"));
                Aj(a);
                bi(this.b, "content");
                this.b.show();
            }
        }
    };
    tk.prototype.A = function () {
        ki(this.b, "cancel");
    };
    tk.prototype.g = function (a) {
        var b = {};
        b[a ? "action_make_private" : "action_make_public"] = "1";
        a = {
            setting_type: this.j
        };
        bi(this.b, "working");
        Ek(this, b, a);
    };
    function Gk(a, b) {
        var c;
        if (a instanceof Gk) {
            this.fb = ea(b) ? b : a.fb;
            Hk(this, a.yb);
            this.sc = a.sc;
            Ik(this, a.xb);
            Jk(this, a.Qb);
            this.Rb = a.Rb;
            Kk(this, a.b.M());
            this.qc = a.qc;
        } else if (a && (c = fe(String(a)))) {
            this.fb = !!b;
            Hk(this, c[1] || "", m);
            var d = c[2] || "";
            this.sc = d ? decodeURIComponent(d) : "";
            Ik(this, c[3] || "", m);
            Jk(this, c[4]);
            this.Rb = (d = c[5] || "") ? decodeURIComponent(d) : "";
            Kk(this, c[6] || "", m);
            this.qc = (c = c[7] || "") ? decodeURIComponent(c) : "";
        } else {
            this.fb = !!b;
            this.b = new Lk(n, 0, this.fb);
        }
    }
    q = Gk.prototype;
    q.yb = "";
    q.sc = "";
    q.xb = "";
    q.Qb = n;
    q.Rb = "";
    q.qc = "";
    q.fb = p;
    q.toString = function () {
        var a = [];
        var b = this.yb;
        if (b) {
            a.push(Mk(b, Nk), ":");
        }
        if ((b = this.xb)) {
            a.push("//");
            var c = this.sc;
            if (c) {
                a.push(Mk(c, Nk), "@");
            }
            a.push(encodeURIComponent(String(b)));
            b = this.Qb;
            if (b != n) {
                a.push(":", String(b));
            }
        }
        if ((b = this.Rb)) {
            if (this.xb && b.charAt(0) != "/") {
                a.push("/");
            }
            a.push(Mk(b, b.charAt(0) == "/" ? Ok : Pk));
        }
        if ((b = this.b.toString())) {
            a.push("?", b);
        }
        if ((b = this.qc)) {
            a.push("#", Mk(b, Qk));
        }
        return a.join("");
    };
    q.M = function () {
        return new Gk(this);
    };
    function Hk(a, b, c) {
        a.yb = c ? (b ? decodeURIComponent(b) : "") : b;
        if (a.yb) {
            a.yb = a.yb.replace(/:$/, "");
        }
    }
    function Ik(a, b, c) {
        a.xb = c ? (b ? decodeURIComponent(b) : "") : b;
    }
    function Jk(a, b) {
        if (b) {
            b = Number(b);
            if (isNaN(b) || b < 0) {
                g(Error("Bad port number " + b));
            }
            a.Qb = b;
        } else {
            a.Qb = n;
        }
    }
    function Kk(a, b, c) {
        if (b instanceof Lk) {
            a.b = b;
            Rk(a.b, a.fb);
        } else {
            if (!c) {
                b = Mk(b, Sk);
            }
            a.b = new Lk(b, 0, a.fb);
        }
    }
    function Tk(a, b, c) {
        a.b.set(b, c);
    }
    function Uk(a, b, c) {
        if (!fa(c)) {
            c = [String(c)];
        }
        Vk(a.b, b, c);
    }
    function Wk(a) {
        Tk(
            a,
            "zx",
            Math.floor(Math.random() * 2147483648).toString(36) +
                Math.abs(Math.floor(Math.random() * 2147483648) ^ v()).toString(36)
        );
        return a;
    }
    function Xk(a, b, c, d) {
        var e = new Gk(n, h);
        if (a) {
            Hk(e, a);
        }
        if (b) {
            Ik(e, b);
        }
        if (c) {
            Jk(e, c);
        }
        if (d) {
            e.Rb = d;
        }
        return e;
    }
    function Mk(a, b) {
        if (ha(a)) {
            return encodeURI(a).replace(b, Yk);
        } else {
            return n;
        }
    }
    function Yk(a) {
        a = a.charCodeAt(0);
        return "%" + ((a >> 4) & 15).toString(16) + (a & 15).toString(16);
    }
    var Nk = /[#\/\?@]/g;
    var Pk = /[\#\?:]/g;
    var Ok = /[\#\?]/g;
    var Sk = /[\#\?@]/g;
    var Qk = /#/g;
    function Lk(a, b, c) {
        this.b = a || n;
        this.e = !!c;
    }
    function Zk(a) {
        if (!a.R && ((a.R = new Ld()), (a.J = 0), a.b)) {
            for (var b = a.b.split("&"), c = 0; c < b.length; c++) {
                var d = b[c].indexOf("=");
                var e = n;
                var f = n;
                if (d >= 0) {
                    e = b[c].substring(0, d);
                    f = b[c].substring(d + 1);
                } else {
                    e = b[c];
                }
                e = va(e);
                e = $k(a, e);
                a.add(e, f ? va(f) : "");
            }
        }
    }
    q = Lk.prototype;
    q.R = n;
    q.J = n;
    q.kb = function () {
        Zk(this);
        return this.J;
    };
    q.add = function (a, b) {
        Zk(this);
        this.b = n;
        a = $k(this, a);
        var c = this.R.get(a);
        if (!c) {
            this.R.set(a, (c = []));
        }
        c.push(b);
        this.J++;
        return this;
    };
    q.remove = function (a) {
        Zk(this);
        a = $k(this, a);
        if (Nd(this.R.e, a)) {
            this.b = n;
            this.J -= this.R.get(a).length;
            return this.R.remove(a);
        } else {
            return p;
        }
    };
    q.clear = function () {
        this.R = this.b = n;
        this.J = 0;
    };
    function al(a, b) {
        Zk(a);
        b = $k(a, b);
        return Nd(a.R.e, b);
    }
    q.Ka = function () {
        Zk(this);
        var a = this.R.ya();
        for (var b = this.R.Ka(), c = [], d = 0; d < b.length; d++) {
            for (var e = a[d], f = 0; f < e.length; f++) {
                c.push(b[d]);
            }
        }
        return c;
    };
    q.ya = function (a) {
        Zk(this);
        var b = [];
        if (a) {
            if (al(this, a)) {
                b = ab(b, this.R.get($k(this, a)));
            }
        } else {
            a = this.R.ya();
            for (var c = 0; c < a.length; c++) {
                b = ab(b, a[c]);
            }
        }
        return b;
    };
    q.set = function (a, b) {
        Zk(this);
        this.b = n;
        a = $k(this, a);
        if (al(this, a)) {
            this.J -= this.R.get(a).length;
        }
        this.R.set(a, [b]);
        this.J++;
        return this;
    };
    q.get = function (a, b) {
        var c = a ? this.ya(a) : [];
        if (c.length > 0) {
            return String(c[0]);
        } else {
            return b;
        }
    };
    function Vk(a, b, c) {
        a.remove(b);
        if (c.length > 0) {
            a.b = n;
            a.R.set($k(a, b), bb(c));
            a.J += c.length;
        }
    }
    q.toString = function () {
        if (this.b) {
            return this.b;
        }
        if (!this.R) {
            return "";
        }
        var a = [];
        for (var b = this.R.Ka(), c = 0; c < b.length; c++) {
            for (var d = b[c], e = encodeURIComponent(String(d)), d = this.ya(d), f = 0; f < d.length; f++) {
                var k = e;
                if (d[f] !== "") {
                    k += "=" + encodeURIComponent(String(d[f]));
                }
                a.push(k);
            }
        }
        return (this.b = a.join("&"));
    };
    q.M = function () {
        var a = new Lk();
        a.b = this.b;
        if (this.R) {
            a.R = this.R.M();
            a.J = this.J;
        }
        return a;
    };
    function $k(a, b) {
        var c = String(b);
        if (a.e) {
            c = c.toLowerCase();
        }
        return c;
    }
    function Rk(a, b) {
        if (b && !a.e) {
            Zk(a);
            a.b = n;
            Kd(
                a.R,
                function (a, b) {
                    var e = b.toLowerCase();
                    if (b != e) {
                        this.remove(b);
                        Vk(this, e, a);
                    }
                },
                a
            );
        }
        a.e = b;
    }
    function bl() {
        this.F = this.j = "";
        this.A = n;
        this.k = this.g = p;
        this.D = n;
        this.V = this.da = this.L = "";
    }
    q = bl.prototype;
    q.Ld = function () {
        return m;
    };
    q.sg = function () {};
    q.Id = function () {};
    q.close = function (a) {
        this.k = p;
        ki(this.e, a || "close");
        this.sg();
    };
    q.create = function (a, b, c, d) {
        if (this.k) {
            if (b) {
                this.A = b;
            }
            if (c) {
                this.D = c;
            }
            if (a && !this.g) {
                this.tg({}, d);
            } else {
                this.Wc();
            }
        }
    };
    q.open = function (a, b, c, d, e, f, k, l, r) {
        this.j = a;
        this.L = b;
        this.da = c;
        if (this.Ld()) {
            t: {
                if (this.g) {
                    if (this.g) {
                        cl(this);
                    }
                } else {
                    this.i = K(this.j + "-lb");
                    if (!this.i) {
                        break t;
                    }
                    this.e = new ai(this.i, l);
                }
                dl(this, "loading");
                try {
                    this.e.setTitle("");
                } catch (A) {}
                this.e.show();
                this.k = m;
            }
            if (d) {
                this.create(e, f, k, r);
            }
        }
    };
    q.tg = function (a, b, c, d, e) {
        if (arguments.length) {
            dl(this, e || "loading");
        }
        this.sendRequest_("XML", a, b, u(this.Ph, this, c || n), d);
    };
    function dl(a, b) {
        switch (b) {
            case "content":
                bi(a.e, "content");
                break;
            case "loading":
                bi(a.e, "loading");
                break;
            case "working":
                bi(a.e, "working");
        }
    }
    function cl(a, b) {
        if (a.g) {
            var c = b || a.V;
            if (c) {
                Tc(a.b, a.F, c);
                a.F = c;
            }
        }
    }
    q.Wc = function (a) {
        if (a) {
            K(this.j + "-dialog").innerHTML = a;
        }
        this.b = M("yt-dialog-fg", this.i);
        a = M("yt-pd-params", this.i);
        this.V = S(a, "start-page") || "";
        V(this.b, "click", u(this.zf, this), "yt-pd-close");
        V(this.b, "click", u(this.yf, this), "yt-pd-setclass");
        V(this.b, "click", u(this.Af, this), "yt-pd-setpage");
        this.Id();
        dl(this, "content");
        this.g = m;
        cl(this);
    };
    q.zf = function () {
        this.close("cancel");
    };
    q.yf = function (a) {
        a = N(a.target, "yt-pd-setclass");
        var b = S(a, "off");
        if (b) {
            Uc(this.b, b, p);
        }
        if ((a = S(a, "on"))) {
            Uc(this.b, a, m);
        }
    };
    q.Af = function (a) {
        a = N(a.target, "yt-pd-setpage");
        if ((a = S(a, "state-container-id"))) {
            cl(this, a);
        }
    };
    q.he = function () {
        this.close();
    };
    q.Ph = function (a, b) {
        var c = Fe(b);
        if (c) {
            var d = Ie(c, "not_eligible");
            var e = Ie(c, "error_message");
            if (d || e) {
                this.he();
            } else {
                if (b) {
                    d = b.redirect_url;
                    if (!d) {
                        try {
                            d = Ie(Fe(b), "redirect_url");
                        } catch (f) {
                            d = n;
                        }
                    }
                    if (d) {
                        Ui(d);
                        d = m;
                    } else {
                        d = p;
                    }
                } else {
                    d = p;
                }
                if (!d) {
                    c = Ie(c, "html_content") || h;
                    if (a) {
                        a(b, u(this.Wc, this, c));
                    } else {
                        this.Wc(c);
                    }
                }
            }
        }
    };
    q.sendRequest_ = function (a, b, c, d, e) {
        b = b || {};
        if (this.A) {
            b.feature = this.A;
        }
        if (this.D) {
            b.next = this.D;
        }
        c = c || {};
        c.session_token = B(this.da);
        a = {
            format: a,
            method: "POST",
            onError: e || u(this.he, this),
            B: d || ba,
            G: c,
            H: b
        };
        Q(this.L, a);
    };
    var el = [];
    function fl(a) {
        var b = la(a);
        if (!el[b]) {
            el[b] = new a();
        }
        return el[b];
    }
    function gl() {
        bl.call(this);
        Jb(z("IDENTITY_PROMPT_CSS_URL"));
    }
    x(gl, bl);
    function hl() {
        fl(gl).open(
            "identity-prompt",
            "/identity_prompt_ajax",
            "identity_prompt_ajax",
            m,
            m,
            h,
            z("IDENTITY_PROMPT_NEXT_URL", document.location.href),
            m
        );
    }
    gl.prototype.Ld = function () {
        var a = pk();
        if (a && a.pauseVideo) {
            a.pauseVideo();
        }
        return m;
    };
    gl.prototype.Id = function () {
        V(this.b, "click", u(this.$, this), "identity-prompt-account-list-item");
    };
    gl.prototype.$ = function () {
        K("identity-prompt-confirm-button").disabled = p;
    };
    function il(a) {
        this.e = this.i = p;
        this.g = n;
        this.b = [];
        if (a) {
            this.k();
            this.j();
        } else {
            a = K("body-container");
            this.b.push(V(a, "mousedown", u(this.k, this), "create-channel-lightbox"));
            this.b.push(V(a, "click", u(this.j, this), "create-channel-lightbox"));
        }
    }
    var jl;
    function kl() {
        jl = new il();
    }
    function ll() {
        jl.dispose();
    }
    il.prototype.dispose = function () {
        U(this.b);
        this.b = [];
    };
    il.prototype.k = function () {
        if (!this.i) {
            Jb(z("CREATE_CHANNEL_CSS_URL"));
            Hb(
                z("CREATE_CHANNEL_JS_URL"),
                u(function () {
                    this.i = m;
                    if (this.g) {
                        ml(this, this.g);
                    }
                }, this)
            );
        }
    };
    il.prototype.D = function () {
        var a = z("CREATE_CHANNEL_NEXT_URL");
        if (a) {
            if (a == "/") {
                Ui(a);
            } else {
                window.history.back();
            }
        }
    };
    il.prototype.j = function (a) {
        var b = "default";
        if (
            a &&
            ((a = S(a.currentTarget, "upsell")),
            a == "settings" || a == "upload" || a == "playlist" || a == "guide" || a == "comment")
        ) {
            b = a;
        }
        ml(this, b);
    };
    function ml(a, b) {
        if (a.i) {
            var c;
            switch (b) {
                case "settings":
                    c = "/profile";
                    break;
                case "guide":
                    c = z("CREATE_CHANNEL_NEXT_URL_GUIDE");
                    break;
                case "upload":
                    c = z("CREATE_CHANNEL_NEXT_URL_UPLOAD");
                    break;
                default:
                    c = document.location.href;
            }
            if (z("CREATE_CHANNEL_NEXT_URL")) {
                c = z("CREATE_CHANNEL_NEXT_URL");
            }
            var d = {
                method: "POST",
                H: {
                    action_get_type: 1
                },
                G: {
                    session_token: B("create_channel_ajax")
                },
                B: u(function (a, d) {
                    this.e = p;
                    var k = d.type;
                    if (k == 4 || k == 6) {
                        fl(bl).open(
                            "create-channel-identity",
                            "/create_channel_ajax",
                            "create_channel_ajax",
                            m,
                            m,
                            b,
                            c
                        );
                    } else {
                        var l = "yt.www.account.CreateChannelLightboxForm.init";
                        if (k == 2) {
                            l = "yt.www.account.CreateGplusDialog.init";
                        }
                        t(l)(this.D, b, c);
                    }
                }, a)
            };
            if (!a.e) {
                a.e = m;
                Q("/create_channel_ajax", d);
            }
        } else {
            a.g = b;
        }
    }
    var nl;
    var ol;
    var pl;
    var ql;
    var rl = [];
    var sl = p;
    var tl = p;
    var ul = [];
    function vl() {
        var a = K("body-container");
        rl.push(V(a, "mousedown", wl, "link-gplus-lightbox"));
        rl.push(V(a, "click", xl, "link-gplus-lightbox"));
        ul.push(D("LINK-GPLUS-LOADER-DISMISS", yl));
        ul.push(D("LINK-GPLUS-LOADER-GOTO-CONTENT-STATE", zl));
        ul.push(D("LINK-GPLUS-LOADER-GOTO-WORKING-STATE", Al));
        ul.push(D("LINK-GPLUS-LOADER-SET-WAIT-CURSOR", Bl));
        ul.push(D("LINK-GPLUS-LOADER-SHOW-DIALOG", Cl));
    }
    function Dl() {
        dc(ul);
        U(rl);
        rl = [];
        nl = p;
    }
    function yl() {
        tl = m;
        ki(ol, "cancel");
    }
    function zl() {
        bi(ol, "content");
    }
    function Al() {
        bi(ol, "working");
    }
    function Bl(a) {
        if (a) {
            document.body.style.cursor = "wait";
        } else if (document.body.style.cursor == "wait") {
            document.body.style.cursor = "default";
        }
    }
    function wl() {
        if (!K("link-gplus-css")) {
            Hb(z("LINK_GPLUS_JS_URL"), El);
            var a = z("LINK_GPLUS_CSS_URL");
            var b = Zc("head", h, h)[0];
            var a = ed("link", {
                id: "link-gplus-css",
                rel: "stylesheet",
                href: a
            });
            ld(b, a);
        }
    }
    function El() {
        sl = m;
        if (nl && sl) {
            Fl();
        }
    }
    function xl(a) {
        if (!ol) {
            var b = K("link-gplus-lb");
            if (!b) {
                return;
            }
            ol = new ai(b, m);
        }
        if (a) {
            b = N(a.target, "link-gplus-lightbox");
            pl = J(b, "ignore-opt-out");
            ql = S(b, "upsell");
            a.preventDefault();
        } else {
            pl = p;
            ql = "signin";
            if ((a = z("ID_MERGE_FEATURE_TYPE"))) {
                ql = a;
            }
        }
        if (tl) {
            if (ql == "upload") {
                Ui("/my_videos_upload");
            }
        } else {
            nl = m;
            Bl(m);
            if (sl) {
                Fl();
            }
        }
    }
    function Fl() {
        var a = "";
        if (ql == "upload") {
            a = "/my_videos_upload";
        } else if (ql == "settings") {
            a = "/account";
        } else if (ql == "active_signin" || ql == "plus_page") {
            a = z("LINK_GPLUS_NEXT_URL");
        }
        t("yt.www.account.LinkGplusDialog.fetchAndShow")(ql, a, pl);
    }
    function Gl() {
        vl();
        wl();
        xl(n);
    }
    function Cl() {
        bi(ol, "content");
        ol.show();
        var a = M("yt-dialog-fg", K("link-gplus-lb"));
        var b = zg(a);
        a.style.position = "fixed";
        a.style.top = "95px";
        if (b.x) {
            a.style.left = b.x + "px";
        }
    }
    var Hl;
    var Il;
    var Jl;
    var Kl;
    function Ll() {
        var a = qi();
        X(M("flag-comment-step1", a));
        W(M("flag-comment-step2", a));
        X(M("flag-comment-step3", a));
    }
    function Ml() {
        var a = qi();
        var b = M("flag-comment-form", a);
        var c = M("flag-comment-block-user-input", a);
        var d = M("submit-flag-comment", a);
        var e = M("flag-comment-error-msg", a);
        X(e);
        c.disabled = m;
        d.disabled = m;
        Q("/comment_servlet", {
            format: "XML",
            method: "POST",
            H: {
                flag_comment: 1
            },
            G: se(Od(b)),
            B: function (b, c) {
                if (c && c.html_content) {
                    X(M("flag-comment-step1", a));
                    X(M("flag-comment-step2", a));
                    W(M("flag-comment-step3", a));
                    M("flag-comment-captcha-placeholder", a).innerHTML = c.html_content;
                } else {
                    li.getInstance().hide();
                }
            },
            onError: function (a, b) {
                var l = b && b.error_message;
                if (l) {
                    var r = M("yt-alert-message", e);
                    td(r, l);
                }
                W(e);
                c.disabled = p;
                d.disabled = p;
            }
        });
    }
    function Nl(a) {
        var b = qi();
        var c = M("abuse-type-placeholder", b);
        a = Ad(a.currentTarget, "LABEL");
        td(c, yd(a));
        M("continue-flag-comment", b).disabled = p;
    }
    function Ol(a) {
        Ol[" "](a);
        return a;
    }
    Ol[" "] = ba;
    var Pl = !F || Hc(9);
    var Ql = F && !Gc("9");
    if (tc) {
        Gc("528");
    }
    if ((!sc || !Gc("1.9b")) && (!F || !Gc("8")) && (!rc || !Gc("9.5"))) {
        if (tc) {
            Gc("528");
        }
    }
    if (!sc || !!Gc("8")) {
        if (F) {
            Gc("9");
        }
    }
    function Rl(a, b) {
        this.type = a;
        this.currentTarget = this.target = b;
    }
    q = Rl.prototype;
    q.dispose = function () {};
    q.Qa = p;
    q.de = m;
    q.stopPropagation = function () {
        this.Qa = m;
    };
    q.preventDefault = function () {
        this.de = p;
    };
    function Sl(a, b) {
        if (a) {
            this.init(a, b);
        }
    }
    x(Sl, Rl);
    q = Sl.prototype;
    q.target = n;
    q.relatedTarget = n;
    q.clientX = 0;
    q.clientY = 0;
    q.button = 0;
    q.keyCode = 0;
    q.charCode = 0;
    q.ctrlKey = p;
    q.altKey = p;
    q.shiftKey = p;
    q.Ra = n;
    q.init = function (a, b) {
        var c = (this.type = a.type);
        Rl.call(this, c);
        this.target = a.target || a.srcElement;
        this.currentTarget = b;
        var d = a.relatedTarget;
        if (d) {
            if (sc) {
                var e;
                t: {
                    try {
                        Ol(d.nodeName);
                        e = m;
                        break t;
                    } catch (f) {}
                    e = p;
                }
                if (!e) {
                    d = n;
                }
            }
        } else if (c == "mouseover") {
            d = a.fromElement;
        } else if (c == "mouseout") {
            d = a.toElement;
        }
        this.relatedTarget = d;
        this.clientX = a.clientX !== h ? a.clientX : a.pageX;
        this.clientY = a.clientY !== h ? a.clientY : a.pageY;
        this.button = a.button;
        this.keyCode = a.keyCode || 0;
        this.charCode = a.charCode || (c == "keypress" ? a.keyCode : 0);
        this.ctrlKey = a.ctrlKey;
        this.altKey = a.altKey;
        this.shiftKey = a.shiftKey;
        this.Ra = a;
        if (a.defaultPrevented) {
            this.preventDefault();
        }
        delete this.Qa;
    };
    q.stopPropagation = function () {
        Sl.P.stopPropagation.call(this);
        if (this.Ra.stopPropagation) {
            this.Ra.stopPropagation();
        } else {
            this.Ra.cancelBubble = m;
        }
    };
    q.preventDefault = function () {
        Sl.P.preventDefault.call(this);
        var a = this.Ra;
        if (a.preventDefault) {
            a.preventDefault();
        } else {
            a.returnValue = p;
            if (Ql) {
                try {
                    if (a.ctrlKey || (a.keyCode >= 112 && a.keyCode <= 123)) {
                        a.keyCode = -1;
                    }
                } catch (b) {}
            }
        }
    };
    q.hh = function () {
        return this.Ra;
    };
    var Tl = "closure_listenable_" + ((Math.random() * 1000000) | 0);
    var Ul = 0;
    function Vl(a, b, c, d, e, f) {
        this.Na = a;
        this.proxy = b;
        this.src = c;
        this.type = d;
        this.capture = !!e;
        this.Nb = f;
        this.key = ++Ul;
        this.removed = this.Ab = p;
    }
    Vl.prototype.handleEvent = function (a) {
        return this.Na.call(this.Nb || this.src, a);
    };
    var Wl = {};
    var Xl = {};
    var Yl = {};
    var Zl = {};
    function $l(a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                $l(a, b[f], c, d, e);
            }
            return n;
        }
        c = am(c);
        if (a && a[Tl]) {
            a = a.Yb(b, c, d, e);
        } else {
            t: {
                if (!b) {
                    g(Error("Invalid event type"));
                }
                d = !!d;
                var k = Xl;
                if (!(b in k)) {
                    k[b] = {
                        J: 0,
                        Fa: 0
                    };
                }
                k = k[b];
                if (!(d in k)) {
                    k[d] = {
                        J: 0,
                        Fa: 0
                    };
                    k.J++;
                }
                var k = k[d];
                var f = la(a);
                var l;
                k.Fa++;
                if (k[f]) {
                    l = k[f];
                    for (var r = 0; r < l.length; r++) {
                        k = l[r];
                        if (k.Na == c && k.Nb == e) {
                            if (k.removed) {
                                break;
                            }
                            l[r].Ab = p;
                            a = l[r];
                            break t;
                        }
                    }
                } else {
                    l = k[f] = [];
                    k.J++;
                }
                r = bm();
                k = new Vl(c, r, a, b, d, e);
                k.Ab = p;
                r.src = a;
                r.Na = k;
                l.push(k);
                if (!Yl[f]) {
                    Yl[f] = [];
                }
                Yl[f].push(k);
                if (a.addEventListener) {
                    a.addEventListener(b, r, d);
                } else {
                    a.attachEvent(b in Zl ? Zl[b] : (Zl[b] = "on" + b), r);
                }
                a = Wl[k.key] = k;
            }
        }
        return a;
    }
    function bm() {
        var a = cm;
        var b = Pl
            ? function (c) {
                  return a.call(b.src, b.Na, c);
              }
            : function (c) {
                  c = a.call(b.src, b.Na, c);
                  if (!c) {
                      return c;
                  }
              };
        return b;
    }
    function dm(a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                dm(a, b[f], c, d, e);
            }
        } else {
            c = am(c);
            if (a && a[Tl]) {
                a.Tc(b, c, d, e);
            } else {
                d = !!d;
                if ((a = em(a, b, d))) {
                    for (f = 0; f < a.length; f++) {
                        if (a[f].Na == c && a[f].capture == d && a[f].Nb == e) {
                            fm(a[f]);
                            break;
                        }
                    }
                }
            }
        }
    }
    function fm(a) {
        if (ia(a) || !a || a.removed) {
            return p;
        }
        var b = a.src;
        if (b && b[Tl]) {
            return gm(b, a);
        }
        var c = a.type;
        var d = a.proxy;
        var e = a.capture;
        if (b.removeEventListener) {
            b.removeEventListener(c, d, e);
        } else if (b.detachEvent) {
            b.detachEvent(c in Zl ? Zl[c] : (Zl[c] = "on" + c), d);
        }
        b = la(b);
        if (Yl[b]) {
            d = Yl[b];
            Ya(d, a);
            if (d.length == 0) {
                delete Yl[b];
            }
        }
        a.removed = m;
        if ((d = Xl[c][e][b])) {
            d.ue = m;
            hm(c, e, b, d);
        }
        delete Wl[a.key];
        return m;
    }
    function hm(a, b, c, d) {
        if (!d.yc && d.ue) {
            for (var e = 0, f = 0; e < d.length; e++) {
                if (d[e].removed) {
                    d[e].proxy.src = n;
                } else {
                    if (e != f) {
                        d[f] = d[e];
                    }
                    f++;
                }
            }
            d.length = f;
            d.ue = p;
            if (f == 0) {
                delete Xl[a][b][c];
                Xl[a][b].J--;
                if (Xl[a][b].J == 0) {
                    delete Xl[a][b];
                    Xl[a].J--;
                }
                if (Xl[a].J == 0) {
                    delete Xl[a];
                }
            }
        }
    }
    function em(a, b, c) {
        var d = Xl;
        if (b in d && ((d = d[b]), c in d && ((d = d[c]), (a = la(a)), d[a]))) {
            return d[a];
        } else {
            return n;
        }
    }
    function im(a, b, c, d, e) {
        var f = 1;
        b = la(b);
        if (a[b]) {
            var k = --a.Fa;
            var l = a[b];
            if (l.yc) {
                l.yc++;
            } else {
                l.yc = 1;
            }
            try {
                for (var r = l.length, A = 0; A < r; A++) {
                    var I = l[A];
                    if (I && !I.removed) {
                        f &= jm(I, e) !== p;
                    }
                }
            } finally {
                a.Fa = Math.max(k, a.Fa);
                l.yc--;
                hm(c, d, b, l);
            }
        }
        return Boolean(f);
    }
    function jm(a, b) {
        if (a.Ab) {
            fm(a);
        }
        return a.handleEvent(b);
    }
    function cm(a, b) {
        if (a.removed) {
            return m;
        }
        var c = a.type;
        var d = Xl;
        if (!(c in d)) {
            return m;
        }
        var d = d[c];
        var e;
        var f;
        if (!Pl) {
            e = b || t("window.event");
            var k = m in d;
            var l = p in d;
            if (k) {
                if (e.keyCode < 0 || e.returnValue != h) {
                    return m;
                }
                t: {
                    var r = p;
                    if (e.keyCode == 0) {
                        try {
                            e.keyCode = -1;
                            break t;
                        } catch (A) {
                            r = m;
                        }
                    }
                    if (r || e.returnValue == h) {
                        e.returnValue = m;
                    }
                }
            }
            r = new Sl();
            r.init(e, this);
            e = m;
            try {
                if (k) {
                    var I = [];
                    for (var O = r.currentTarget; O; O = O.parentNode) {
                        I.push(O);
                    }
                    f = d[m];
                    f.Fa = f.J;
                    for (var P = I.length - 1; !r.Qa && P >= 0 && f.Fa; P--) {
                        r.currentTarget = I[P];
                        e &= im(f, I[P], c, m, r);
                    }
                    if (l) {
                        f = d[p];
                        f.Fa = f.J;
                        for (P = 0; !r.Qa && P < I.length && f.Fa; P++) {
                            r.currentTarget = I[P];
                            e &= im(f, I[P], c, p, r);
                        }
                    }
                } else {
                    e = jm(a, r);
                }
            } finally {
                if (I) {
                    I.length = 0;
                }
            }
            return e;
        }
        c = new Sl(b, this);
        return (e = jm(a, c));
    }
    var km = "__closure_events_fn_" + ((Math.random() * 1000000000) >>> 0);
    function am(a) {
        if (ja(a)) {
            return a;
        } else {
            return (
                a[km] ||
                (a[km] = function (b) {
                    return a.handleEvent(b);
                })
            );
        }
    }
    function lm(a) {
        var b;
        switch (a) {
            case "PENDING":
                b = $b("COMMENT_PENDING");
                break;
            case "BLOCKED":
                b = $b("COMMENT_BLOCKED");
                break;
            case "EMAIL":
                b = $b("COMMENT_ERROR_EMAIL");
                break;
            case "INLINE_CAPTCHAFAIL":
                b = $b("COMMENT_CAPTCHAFAIL");
                break;
            case "SHOW_COUNTDOWN":
                b = $b("SHOW_COUNTDOWN");
                break;
            case "FAILED_MAINTENANCE":
                b = $b("COMMENT_FAILED_MAINTENANCE");
                break;
            case "FAILED_OWNER_LINKING":
                b = $b("COMMENT_OWNER_LINKING");
                break;
            case "FAILED_HASLINK":
                b = $b("FAILED_HASLINK");
                break;
            case "FAILED_HASTAGS":
                b = $b("FAILED_HASTAGS");
                break;
            case "FAILED_ASCIIART":
                b = $b("FAILED_ASCIIART");
                break;
            case "FAILED_TOOSHORT":
                b = $b("FAILED_TOOSHORT");
                break;
            case "FAILED_TOOLONG":
                b = $b("FAILED_TOOLONG");
                break;
            case "FAILED_BADPARENT":
                b = $b("FAILED_BADPARENT");
        }
        return b || n;
    }
    function mm(a, b, c) {
        this.D = !!c;
        this.N = a;
        this.Ze = K("all-comments");
        this.Ha = ag("button", n, a);
        this.fa = ag("textarea", n, a);
        this.Va = n;
        this.b = M("comments-remaining", this.N);
        this.k = parseInt(S(this.b, "max-count"), 10);
        this.Ta = M("comments-post-message", this.N);
        this.jd = M("yt-alert-content", this.Ta);
        this.e = M("comments-threshold-countdown", this.N);
        this.j = [];
        this.i = [];
        this.g = n;
        nm(this);
        om(this, this.fa, "focus", this.pd);
        om(this, this.fa, "blur", this.ef);
        om(this, this.N, "submit", this.od);
        om(this, this.fa, "change", this.qd);
        om(this, this.fa, "keyup", this.qd);
        om(this, this.fa, "keydown", this.ff);
        if (b) {
            this.pd();
        }
    }
    function pm(a) {
        U(a.j);
        a.j = [];
        y(a.i, function (a) {
            window.clearInterval(a);
        });
        a.i = [];
        Sf(a.N, "initialized");
    }
    function qm(a) {
        rm(a);
        sm(a);
        H(a.N, "has-focus");
        a.Ha.disabled = p;
        a.fa.value = "";
        nm(a);
        a.fa.blur();
        a.g = n;
        pm(a);
        E("comment-form-reset");
    }
    q = mm.prototype;
    q.focus = function () {
        this.fa.focus();
    };
    function om(a, b, c, d) {
        a.j.push(T(b, c, u(d, a)));
    }
    function rm(a) {
        if (a.Va) {
            a.Va.innerHTML = "";
        }
    }
    function nm(a) {
        var b = a.k - a.fa.value.length;
        a.b.innerHTML = ac("CHARACTERS_REMAINING" in Rb ? Rb.CHARACTERS_REMAINING : {}, b);
        b = b < 0;
        Uc(a.b, "too-many", b);
        a.Ha.disabled = b;
    }
    function tm(a, b) {
        var c = u(function () {
            if (b == 0) {
                window.clearInterval(d);
                sm(this);
            } else {
                b--;
                this.e.innerHTML = ac("SECONDS_REMAINING" in Rb ? Rb.SECONDS_REMAINING : {}, b);
            }
        }, a);
        um(a);
        var d = Xb(c, 1000);
        c();
        a.i.push(d);
    }
    function um(a) {
        X(a.b);
        W(a.e);
        a.Ha.disabled = m;
    }
    function sm(a) {
        X(a.e);
        X(a.Ta);
        W(a.b);
        a.e.innerHTML = "";
        a.Ha.disabled = p;
    }
    q.qd = function () {
        if (!this.fa.readOnly) {
            nm(this);
        }
    };
    q.ff = function (a) {
        if (this.D) {
            switch (a.keyCode) {
                case 13:
                    this.od(a);
                    break;
                case 27:
                    qm(this);
            }
        }
    };
    q.pd = function () {
        if (!J(this.N, "has-focus")) {
            X(this.Ta);
        }
        G(this.N, "has-focus");
        E("comments-focus", this.N);
    };
    q.ef = function () {
        E("comments-blur", this.N);
    };
    q.od = function (a) {
        a.preventDefault();
        if (!this.Ha.disabled) {
            this.Ha.disabled = m;
            this.fa.readOnly = m;
            a = se(Od(this.N));
            a.screen = ue({
                h: window.screen.height,
                w: window.screen.width,
                d: window.screen.colorDepth
            });
            var b = a.comment;
            var b = {
                return_ajax: "true",
                len: b.length,
                wc: b.split(/\s+/).length
            };
            if (this.N.reply_parent_id.value) {
                b.reply = 1;
            }
            if (this.g) {
                b.tag = this.g;
            }
            var c = z("PLAYBACK_ID");
            if (c) {
                a.plid = c;
            }
            Q(this.N.action, {
                format: "XML",
                method: "POST",
                H: b,
                G: a,
                ka: function (a, b) {
                    var c = b.str_code;
                    switch (c) {
                        case "OK":
                            c = document.createElement("ul");
                            c.innerHTML = b.html_content;
                            c = od(c);
                            if (this.N.reply_parent_id.value) {
                                var k = Ad(this.N, n, "comments-post-container");
                                var l = Ad(k, n, "comment");
                                md(k);
                                Tc(l, "replying", "has-child");
                                G(c, "child");
                                Uc(
                                    c,
                                    "last",
                                    !(l.nextElementSibling != h ? l.nextElementSibling : pd(l.nextSibling, m))
                                );
                                if (l.parentNode) {
                                    l.parentNode.insertBefore(c, l.nextSibling);
                                }
                            } else {
                                ld(this.Ze, c);
                                qm(this);
                            }
                            Aj(c);
                            E("comment-submit-success");
                            if (b.show_feed_privacy_dialog == "True") {
                                E("SHOW-FEED-PRIVACY-COMMENT-DIALOG", z("VIDEO_ID"), b.time_created);
                            }
                            break;
                        case "PENDING":
                            rm(this);
                            this.jd.innerHTML = $b("COMMENT_PENDING");
                            Tc(this.Ta, "yt-alert-error", "yt-alert-info");
                            W(this.Ta);
                            break;
                        default:
                            vm(this, c, b);
                    }
                    this.fa.readOnly = p;
                },
                Q: this
            });
            hf("comment");
        }
    };
    function vm(a, b, c) {
        var d = lm(b) || $b("COMMENT_ERROR");
        a.jd.innerHTML = d;
        Tc(a.Ta, "yt-alert-info", "yt-alert-error");
        W(a.Ta);
        switch (b) {
            case "INLINE_CAPTCHA":
            case "INLINE_CAPTCHAFAIL":
                Q("/comment_servlet?gimme_captcha=1", {
                    format: "XML",
                    method: "POST",
                    G: {
                        session_token: B("comment_servlet")
                    },
                    B: function (a, b) {
                        if (!this.Va) {
                            this.Va = document.createElement("div");
                            this.Va.className = "comment-captcha";
                            var c = this.fa;
                            if (c.parentNode) {
                                c.parentNode.insertBefore(this.Va, c.nextSibling);
                            }
                        }
                        this.Va.innerHTML = b.html_content;
                        this.Ha.disabled = p;
                    },
                    Q: a
                });
                break;
            case "SHOW_COUNTDOWN":
                tm(a, parseInt(c.countdown_timer, 10) || 30);
                break;
            default:
                a.Ha.disabled = p;
                rm(a);
        }
    }
    function wm(a) {
        this.C = a;
        this.xd = M("yt-uix-pager-show-more");
        this.g = !!z("ENABLE_LIVE_COMMENTS");
        this.b = [];
        if ((a = M("comments-pagination", this.C)) && S(a, "ajax-enabled")) {
            this.b.push(V(this.C, "click", u(this.i, this), "yt-uix-pager-button"));
        }
    }
    wm.prototype.i = function (a) {
        a.preventDefault();
        if (!J(a.currentTarget, "yt-uix-button-toggled")) {
            X(this.xd);
            E("comments-page-changing");
            if (this.Tb) {
                this.e(2);
            } else {
                xm(this, u(this.e, this, 2));
            }
        }
    };
    wm.prototype.e = function (a) {
        var b = K("comments-view");
        b.appendChild(this.Tb);
        Aj(b);
        if ((b = K("comments-textarea"))) {
            b.disabled = p;
            b.id = "";
        }
        if ((b = M("comment-list", this.C))) {
            var c = M("live-comments-setting", this.C);
            E("comments-page-changed", b, c, a);
        }
        xm(this);
    };
    function xm(a, b) {
        var c = Zc("li", "comment", h);
        var c = S(c[c.length - 1], "id");
        var d = a.Tb ? p : m;
        W("comments-loading");
        ym(a, c, function (a, c) {
            if (c.html_content) {
                X("comments-loading");
                this.Tb = document.createElement("div");
                this.Tb.innerHTML = c.html_content;
                if (!d && Zc("li", "comment", this.Tb).length > 0) {
                    W(this.xd);
                }
                if (b) {
                    b();
                }
            }
        });
    }
    function ym(a, b, c) {
        Q("/watch_ajax?action_get_comments=1", {
            format: "XML",
            H: {
                v: z("VIDEO_ID"),
                p: 1,
                commentthreshold: z("COMMENTS_THRESHHOLD"),
                commenttype: "everything",
                enable_live_comments: a.g ? "yes" : n,
                last_comment_id: b,
                page_size: z("COMMENTS_PAGE_SIZE"),
                source: z("COMMENT_SOURCE")
            },
            B: c,
            Q: a
        });
    }
    function zm(a, b, c) {
        a = Ad(a, "form");
        if (!Tf(a, "initialized")) {
            R(a, "initialized", "true");
            Hl = new mm(a, !b, c);
            if (b) {
                Hl.focus();
            }
        }
    }
    function Am() {
        var a = parseInt(z("WATCH7_DELAYED_COMMENTS"), 10);
        if (a) {
            Il = C(Bm, a);
        } else {
            Cm();
        }
    }
    function Bm() {
        Jl =
            Q("/comments_ajax", {
                method: "POST",
                H: {
                    v: z("VIDEO_ID")
                },
                G: {
                    session_token: B("comments_ajax")
                },
                B: function (a, b) {
                    if (b) {
                        t("spf.process")(b);
                        Cm();
                        Aj(K("comments-view"));
                    }
                }
            }) || n;
    }
    function Cm() {
        var a = K("comments-view");
        Kl = new wm(K("watch-discussion"));
        Dm.push(V(a, "click", Em, "comment-action"));
        if ((a = K("comments-textarea"))) {
            a.disabled = p;
            a.id = "";
        }
        if (z("COMMENT_OPEN_REPLY_BOX")) {
            a = L("comment", K("linked-comments-header"));
            Fm(a[a.length - 1]);
        }
    }
    function Gm() {
        if (Jl) {
            Jl.abort();
            Jl = n;
        }
        if (Il) {
            Yb(Il);
        }
        if (Hl) {
            pm(Hl);
            Hl = n;
        }
        var a = Kl;
        U(a.b);
        a.b = [];
        Kl = n;
        U(Dm);
        Dm = [];
    }
    function Em(a) {
        a = a.currentTarget;
        var b = Ad(a, n, "comment");
        switch (S(a, "action")) {
            case "approve":
                Hm(b);
                break;
            case "block":
                if (confirm($b("BLOCK_USER"))) {
                    Im(b, m);
                    G(b, "blocked");
                }
                break;
            case "unblock":
                Im(b, p);
                H(b, "blocked");
                break;
            case "flag-in-place":
                if (Jm(p)) {
                    var c = K("comment-flag-area");
                    a = S(b, "id");
                    var d = S(b, "author-id");
                    var e = yd(M("author", b));
                    var b = M("comment-text", b).innerHTML;
                    var f = z("VIDEO_ID");
                    li.getInstance().show(c);
                    c = qi();
                    M("flagged-comment-id", c).value = a;
                    M("flagged-comment-author-id", c).value = d;
                    M("flagged-comment-video-id", c).value = f;
                    td(M("flagged-comment-author-name", c), e);
                    M("flagged-comment-text", c).appendChild(id(b));
                    T(M("continue-flag-comment", c), "click", Ll);
                    V(c, "click", Ml, "submit-flag-comment");
                    V(c, "click", Nl, "abuse-type-radio-input");
                }
                break;
            case "flag":
                Km(b, "mark_comment_as_spam");
                break;
            case "flag-profile-pic":
                Km(b, "flag_profile_pic");
                break;
            case "unflag":
                a = S(b, "id");
                Q("/comment_servlet", {
                    format: "XML",
                    method: "POST",
                    G: {
                        unmark_comment_as_spam: a,
                        entity_id: z("VIDEO_ID"),
                        session_token: B("comment_servlet")
                    }
                });
                break;
            case "hide":
                G(b, "hidden");
                break;
            case "show":
                H(b, "hidden");
                break;
            case "remove":
                Lm(b);
                break;
            case "reply":
                Fm(b);
                break;
            case "realtime-reply":
                if (Jm(m)) {
                    if (!Hl) {
                        a = M("comments-textarea", K("comments-view"));
                        zm(a);
                    }
                    a = Hl;
                    qm(a);
                    a.focus();
                }
                break;
            case "vote-up":
                Mm(b, m);
                break;
            case "vote-down":
                Mm(b, p);
                break;
            case "show-parent":
                Nm(b);
        }
    }
    function Jm(a) {
        if (z("COMMENTS_SIGNIN_URL")) {
            Ui(z("COMMENTS_SIGNIN_URL"));
            return p;
        } else if (a && z("COMMENTS_CHANNEL_CREATE_URL")) {
            Ui(z("COMMENTS_CHANNEL_CREATE_URL"));
            return p;
        } else if (!z("COMMENTS_YPC_CAN_POST_OR_REACT_TO_COMMENT")) {
            return p;
        } else {
            return m;
        }
    }
    function Hm(a) {
        var b = S(a, "id");
        var c = z("VIDEO_ID");
        H(a, "pending");
        Q("/comment_servlet?field_approve_comment=1", {
            format: "XML",
            method: "POST",
            G: {
                comment_id: b,
                entity_id: c,
                session_token: B("comment_servlet")
            },
            onError: function () {
                G(a, "pending");
            }
        });
    }
    function Im(a, b) {
        var c = {};
        c["action_" + (b ? "" : "un") + "block_commenter"] = 1;
        var d = S(a, "id");
        Q("/link_ajax", {
            format: "XML",
            method: "POST",
            H: c,
            G: {
                session_token: B("link_ajax"),
                comment_id: d
            },
            B: function (a, b) {
                if (b && b.success_message) {
                    window.alert(b.success_message);
                }
            },
            onError: function (a, b) {
                if (b && b.error_message) {
                    window.alert(b.error_message);
                }
            }
        });
    }
    function Km(a, b) {
        if (Jm(p)) {
            var c = S(a, "id");
            var d = z("VIDEO_ID");
            X(a);
            G(a, "flagged");
            d = {
                entity_id: d
            };
            d[b] = c;
            Q("/comment_servlet", {
                format: "XML",
                method: "POST",
                H: d,
                G: {
                    session_token: B("comment_servlet")
                },
                onError: function () {
                    W(a);
                    H(a, "flagged");
                }
            });
        }
    }
    function Lm(a) {
        var b = S(a, "id");
        var c = z("VIDEO_ID");
        X(a);
        Q("/comment_servlet?remove_comment=1", {
            format: "XML",
            method: "POST",
            G: {
                comment_id: b,
                entity_id: c,
                session_token: B("comment_servlet")
            },
            onError: function () {
                W(a);
            }
        });
    }
    function Fm(a) {
        if (Jm(m)) {
            if (J(a, "replying")) {
                if (J(a, "replying")) {
                    H(a, "replying");
                    a = M("comments-post-container", a);
                    md(a);
                }
            } else {
                G(a, "replying");
                var b = M("comments-post", K("watch-discussion") || K("watch-discussion"));
                var b = Zf(b);
                var c = document.createElement("div");
                c.className = "comments-post-container";
                a.appendChild(c);
                c.appendChild(b);
                b = new mm(b);
                qm(b);
                c = S(a, "id");
                b.N.reply_parent_id.value = c;
                if ((a = S(a, "tag"))) {
                    b.g = a;
                }
                b.focus();
            }
        }
    }
    function Mm(a, b) {
        if (Jm(p) && !S(a, "voted")) {
            var c = S(a, "id");
            var d = z("VIDEO_ID");
            var e = S(a, "score") || "0";
            var f = b ? 1 : -1;
            R(a, "voted", f + "");
            if (b) {
                Tc(a, "voted-down", "voted-up");
            } else {
                Tc(a, "voted-up", "voted-down");
            }
            c = {
                a: f,
                id: c,
                video_id: d,
                old_vote: e
            };
            if ((d = S(a, "tag"))) {
                c.tag = d;
            }
            Q("/comment_voting", {
                format: "XML",
                method: "POST",
                H: c,
                G: {
                    session_token: B("comment_voting")
                }
            });
        }
    }
    function Nm(a) {
        var b = S(a, "id");
        var c = z("VIDEO_ID");
        H(a, "has-child");
        G(a, "child");
        var d = K("parent-comment-loading");
        if (d) {
            var e = Zf(d);
            if (a.parentNode) {
                a.parentNode.insertBefore(e, a);
            }
            W(e);
        }
        Q("/comment_servlet?get_comment_parent=1", {
            format: "XML",
            method: "POST",
            G: {
                comment_id: b,
                entity_id: c,
                session_token: B("comment_servlet")
            },
            B: function (b, c) {
                var d = document.createElement("ul");
                d.innerHTML = c.html_content;
                d = od(d);
                if (a.parentNode) {
                    a.parentNode.insertBefore(d, a);
                }
                md(e);
                xj(d);
            },
            onError: function (b, c) {
                G(a, "has-child");
                H(a, "child");
                md(e);
                if (c && c.error_message) {
                    window.alert(c.error_message);
                } else {
                    window.alert("Request failed, please try later.");
                }
            }
        });
    }
    var Dm = [];
    var Om;
    var Pm;
    var Qm;
    var Rm;
    var Sm;
    var Tm;
    var Um;
    var Vm = [];
    function Wm() {
        var a = qi();
        var b = M("subscription-picker", a);
        var a = S(b, "collection-id");
        var c = L("subscription-list-item", b);
        var d = Oa(
            Na(c, function (a) {
                return J(a, "selected") && !J(a, "saved");
            }),
            function (a) {
                return S(a, "channel-id");
            }
        );
        var c = Oa(
            Na(c, function (a) {
                return !J(a, "selected") && J(a, "saved");
            }),
            function (a) {
                return S(a, "channel-id");
            }
        );
        var e = M("collection-name-input", b).value;
        Xm(b);
        Ym(b, m);
        e = {
            name: e,
            session_token: B("subscription_ajax")
        };
        if (a) {
            var f = "/subscription_ajax?action_update_collection=1";
            e.collection_id = a;
            e.added_ids = d.join(",");
            e.removed_ids = c.join(",");
        } else {
            f = "/subscription_ajax?action_add_collection=1";
            e.external_channel_ids = d.join(",");
        }
        Q(f, {
            method: "POST",
            G: e,
            B: function (a, c) {
                Xm(b);
                li.getInstance().hide();
                if (c.response && c.response.collection_url) {
                    Ui(c.response.collection_url);
                }
            },
            onError: Zm(b)
        });
    }
    function $m() {
        var a = qi();
        var b = M("subscription-picker", a);
        var a = S(b, "collection-id");
        Xm(b);
        Ym(b, m);
        Q("/subscription_ajax?action_remove_collection=1", {
            method: "POST",
            G: {
                collection_id: a,
                session_token: B("subscription_ajax")
            },
            B: function () {
                Xm(b);
                li.getInstance().hide();
                Ui("/");
            },
            onError: Zm(b)
        });
    }
    function an(a) {
        Vc(a.currentTarget, "selected");
    }
    function bn() {
        var a = qi();
        var a = M("subscription-picker", a);
        var b = M("subscription-search-input", a);
        cn(a, b && b.value);
    }
    function dn() {
        var a = qi();
        var a = M("subscription-picker", a);
        M("subscription-search-input", a).value = "";
        cn(a, "");
    }
    function cn(a, b) {
        var c = L("subscription-list-item", a);
        var d = RegExp(b, "i");
        y(c, function (a) {
            var c = S(a, "channel-name");
            vg(a, !b || d.test(c));
        });
        c = M("subscription-search-clear", a);
        yg(c, !!b);
    }
    function Xm(a) {
        en(a, "");
        fn(a, p);
        Ym(a, p);
    }
    function fn(a, b) {
        var c = M("subscription-picker-loading", a);
        vg(c, b);
    }
    function Ym(a, b) {
        var c = M("subscription-picker-saving", a);
        vg(c, b);
    }
    function en(a, b) {
        var c = M("subscription-picker-errors", a);
        vg(c, b != "");
        if (b) {
            c.innerHTML = b;
        }
    }
    function Zm(a) {
        return function (b, c) {
            Xm(a);
            var d = c.errors;
            if (d && d.length > 0) {
                en(a, d[0]);
            }
        };
    }
    var gn = [];
    var hn = "";
    function jn() {
        Pg("addto-watch-later-button", "click", kn);
        Pg("addto-watch-later-button-success", "click", ln);
        Pg("addto-watch-later-button-sign-in", "click", mn);
        gn.push(V(K("shared-addto-watch-later-login"), "click", nn, "sign-in-link"));
    }
    function on() {
        Qg("addto-watch-later-button", kn);
        Qg("addto-watch-later-button-success", ln);
        Qg("addto-watch-later-button-sign-in", mn);
        U(gn);
        gn = [];
    }
    function mn(a) {
        hn = S(a, "video-ids");
    }
    function nn(a) {
        var b = xe("/addto_ajax", {
            action_redirect_to_signin_with_add: 1,
            list_type: "WL",
            video_ids: hn,
            next_url: document.location
        });
        var c = document.createElement("form");
        c.action = b;
        c.method = "POST";
        b = document.createElement("input");
        b.type = "hidden";
        b.name = "session_token";
        b.value = B("addto_ajax_logged_out");
        c.appendChild(b);
        document.body.appendChild(c);
        c.submit();
        a.preventDefault();
    }
    function kn(a) {
        Sc(a, "addto-watch-later-button", "addto-watch-later-button-loading");
        var b = S(a, "video-ids");
        Q("/addto_ajax", {
            method: "POST",
            format: "XML",
            H: {
                action_add_to_watch_later_list: 1
            },
            G: {
                session_token: B("addto_ajax"),
                video_ids: b
            },
            B: function (c, d) {
                pn(d.list_id, b, a);
            },
            onError: function (c, d) {
                if (d.return_code == 6) {
                    pn(d.list_id, b, a);
                } else {
                    qn(a, d);
                }
            }
        });
    }
    function ln(a) {
        Sc(a, "addto-watch-later-button-success", "addto-watch-later-button-loading");
        var b = S(a, "video-ids");
        Q("/addto_ajax", {
            method: "POST",
            format: "XML",
            H: {
                action_delete_from_watch_later_list: 1
            },
            G: {
                session_token: B("addto_ajax"),
                video_ids: b
            },
            B: function () {
                Sc(a, "addto-watch-later-button-loading", "addto-watch-later-button");
            },
            onError: function (b, d) {
                qn(a, d);
            }
        });
    }
    function pn(a, b, c) {
        Sc(c, "addto-watch-later-button-loading", "addto-watch-later-button-success");
        var d = $b("ADDTO_WATCH_LATER_ADDED");
        Li(Hi.getInstance(), c, d);
        E("WATCH_LATER_UPDATED", a, b.split(","));
    }
    function qn(a, b) {
        Sc(a, "addto-watch-later-button-loading", "addto-watch-later-button-error");
        var c = b.error_message || $b("ADDTO_WATCH_LATER_ERROR");
        Li(Hi.getInstance(), a, c);
    }
    function rn(a, b, c) {
        this.b = a;
        this.Y = b;
        Q("/playlist_ajax", {
            H: {
                action_get_addto_panel: 1,
                video_id: this.Y
            },
            B: function (a, b) {
                sn(this, b.html);
                c();
            },
            Q: this
        });
    }
    q = rn.prototype;
    q.dispose = function () {
        tn(this);
    };
    function sn(a, b) {
        a.b.innerHTML = b;
        a.j = M("sort-playlists", a.b);
        a.e = M("playlist-items", a.b);
        a.F = M("added-to-message", a.b);
        a.A = M("added-to-message-title", a.b);
        a.Oe = M("note-added-message", a.b);
        a.Ne = M("note-added-message-title", a.b);
        a.i = M("create-playlist", a.b);
        if (a.i) {
            a.g = M("new-playlist-title", a.b);
            a.da = M("create-new-playlist", a.b);
        }
        a.ma = T(a.j, "change", u(a.Pe, a));
        a.V = T(a.i, "submit", u(a.Ue, a));
        a.k = V(a.b, "click", u(a.Re, a), "playlist-item-favorite");
        a.D = V(a.b, "click", u(a.Se, a), "playlist-item");
        a.$ = V(a.b, "click", u(a.Te, a), "save-note");
        a.L = V(a.b, "click", u(a.Qe, a), "cancel-note");
        a.ea = T(a.g, "keyup", u(a.Ve, a));
        un(a, a.j.value);
        Mh();
    }
    function tn(a) {
        U(a.ma);
        U(a.V);
        U(a.k);
        U(a.D);
        U(a.$);
        U(a.L);
        U(a.ea);
    }
    q.Pe = function (a) {
        a = a.currentTarget.value;
        un(this, a);
        Q("/playlist_ajax?action_update_addto_sort_criteria=1", {
            H: {
                criteria: a
            }
        });
    };
    function un(a, b) {
        var c = {
            created: a.Bg,
            privacy: a.Cg,
            "a-z": a.ce,
            "z-a": a.Dg
        }[b];
        if (c) {
            var d = bb(L("playlist-item", a.e));
            var e = M("playlist-item-favorite", a.e);
            d.push(e);
            vn(a, d.sort(u(c, a)));
        }
    }
    function vn(a, b) {
        var c = document.createDocumentFragment();
        y(b, function (a) {
            c.appendChild(a);
        });
        kd(a.e);
        jd(a.e, c);
    }
    q.Cg = function (a, b) {
        var c = S(a, "is-private") || "";
        var d = S(b, "is-private") || "";
        return ua(c, d);
    };
    q.Bg = function (a, b) {
        function c(a) {
            if (Tf(a, "time-created")) {
                a = S(a, "time-created");
                return parseInt(a, 10);
            } else {
                return new Date().getTime() / 1000;
            }
        }
        return c(b) - c(a);
    };
    q.ce = function (a, b) {
        var c = S(a, "title") || "";
        var d = S(b, "title") || "";
        return ua(c, d);
    };
    q.Dg = function (a, b) {
        return this.ce(b, a);
    };
    q.Ue = function (a) {
        a.preventDefault();
        a = M("create-playlist", this.b);
        if (!ta(this.g.value)) {
            wn(this, a);
        }
    };
    function wn(a, b) {
        G(b, "loading");
        Ee(b, {
            Q: a,
            B: function (a, d) {
                H(b, "loading");
                if (d.html) {
                    tn(this);
                    sn(this, d.html);
                    if (d.show_feed_privacy_dialog) {
                        E("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", d.video_id, d.playlist_id);
                    }
                } else if (d.errors) {
                    xn(this, d.errors[0]);
                }
            }
        });
    }
    function xn(a, b) {
        var c = M("added-to-error-message", a.b);
        M("yt-alert-content", c).innerHTML = b;
        W(c);
    }
    q.Re = function (a) {
        a.stopPropagation();
        yn(this, a.currentTarget);
    };
    function yn(a, b) {
        G(b, "loading");
        Q("/addto_ajax", {
            method: "POST",
            format: "XML",
            H: {
                action_add_to_favorites: 1
            },
            G: {
                video_ids: a.Y,
                session_token: B("addto_ajax"),
                plid: z("PLAYBACK_ID")
            },
            Q: a,
            B: function (a, d) {
                H(b, "loading");
                zn(this, b);
                An(b);
                if (d.show_feed_privacy_dialog == "True") {
                    E("SHOW-FEED-PRIVACY-FAVORITE-DIALOG", this.Y);
                }
            },
            onError: u(a.pe, a, b)
        });
    }
    q.pe = function (a, b, c) {
        H(a, "loading");
        xn(this, c.error_message);
    };
    q.Se = function (a) {
        var b = a.currentTarget;
        if (!J(b, "selected")) {
            a.stopPropagation();
            Bn(this);
            Cn(this, b);
        }
    };
    function Cn(a, b) {
        var c = S(b, "playlist-id");
        var d = K("playlist-addto-top-checkbox").checked ? "True" : "False";
        G(b, "loading");
        Q("/addto_ajax", {
            method: "POST",
            format: "XML",
            H: {
                action_add_to_playlist: 1
            },
            G: {
                playlist_id: c,
                video_ids: a.Y,
                session_token: B("addto_ajax"),
                plid: z("PLAYBACK_ID"),
                add_to_top: d
            },
            Q: a,
            B: function (a, d) {
                this.Sd = d.setvideo_id;
                H(b, "loading");
                if (d.show_private_video_warning == "True") {
                    var k = M("private-video-warning", M("watch-playlist-drawer"));
                    if (k) {
                        W(k);
                    }
                }
                G(b, "selected");
                zn(this, b);
                An(b);
                if (d.show_feed_privacy_dialog == "True") {
                    E("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", this.Y, c);
                }
            },
            onError: u(a.pe, a, b)
        });
    }
    function An(a) {
        a = M("playlist-video-count", a);
        a.innerHTML = parseInt(a.innerHTML, 10) + 1;
    }
    q.Te = function (a) {
        a.preventDefault();
        a = N(a.currentTarget, "playlist-note-form");
        Dn(this, a);
    };
    q.Qe = function () {
        Bn(this);
    };
    function Dn(a, b) {
        G(b, "loading");
        Ee(b, {
            G: {
                session_token: B("playlist_bar_ajax"),
                setvideo_id: a.Sd
            },
            Q: a,
            B: function () {
                Bn(this);
                H(b, "loading");
                var a = M("playlist-name", b);
                this.Ne.innerHTML = a.value;
                a = this.Oe;
                if (this.Ub) {
                    X(this.Ub);
                }
                this.Ub = a;
                W(a);
            },
            onError: function (a, d) {
                H(b, "loading");
                xn(this, d.errors[0]);
            }
        });
    }
    function Bn(a) {
        var b = M("selected", a.b);
        if (b) {
            H(b, "selected");
            a.Sd = n;
        }
    }
    function zn(a, b) {
        a.A.innerHTML = S(b, "title");
        var c = a.F;
        if (a.Ub) {
            X(a.Ub);
        }
        a.Ub = c;
        W(c);
        E("PLAYLIST_UPDATED");
    }
    q.Ve = function () {
        this.da.disabled = ta(this.g.value);
    };
    var En;
    var Fn = [];
    function Gn(a) {
        if (K("guide-subscriptions-promo")) {
            E("replace-no-subs-promo");
        } else {
            var b = document.createElement("ul");
            b.innerHTML = a;
            a = bb(nd(b));
            y(a, function (a) {
                G(a, "guide-notification-new");
                var b = M("guide-item", a);
                var e = S(b, "channel-id");
                if (e && Hn(e) == n) {
                    ld(Rm, a);
                    In();
                    Jn(a, p, function () {
                        H(a, "guide-notification-new");
                        if (e == z("CHANNEL_ID")) {
                            G(b, "guide-item-selected");
                        }
                    });
                    Kn(K("collapsed-guide-sub-notification"), a);
                }
            });
        }
        a = b = n;
    }
    function Ln(a) {
        if ((a = Hn(a))) {
            if (Oc && (!F || !Gc("9") || Gc("10") || !s.SVGElement || !(a instanceof s.SVGElement))) {
                a = a.parentElement;
            } else {
                a = a.parentNode;
                a = ka(a) && a.nodeType == 1 ? a : n;
            }
            md(a);
        }
        In();
        if ((a = K("collapsed-guide-sub-notification"))) {
            H(a, "guide-notification");
        }
    }
    function Mn() {
        var a = K("watch-later-guide-item");
        // backtube: the guide doesn't have this item.
        if (!a) {
            return;
        }
        Jn(a, m);
        Kn(K("collapsed-guide-watch-later-notification"), a);
    }
    function Nn() {
        var a = K("playlists-guide-item");
        // backtube: the guide doesn't have this item.
        if (!a) {
            return;
        }
        Jn(a, m);
        Kn(K("collapsed-guide-playlist-notification"), a);
    }
    function Jn(a, b, c) {
        E("guide-show-notification");
        G(a, "guide-notification");
        var d = M("guide-item", a);
        if (b) {
            var e = S(a, "notification-text") || yd(d);
            var f = d.innerHTML;
            kd(d);
            td(d, e);
        }
        var k = ed("span", {
            className: "guide-notification-icon"
        });
        d.appendChild(k);
        C(function () {
            G(a, "guide-notification-enabled");
        }, 0);
        C(function () {
            H(a, "guide-notification-enabled");
            if (b) {
                d.innerHTML = f;
            } else {
                md(k);
            }
            C(function () {
                H(a, "guide-notification");
            }, fj(d));
            if (c) {
                c();
            }
        }, 3000);
    }
    function Kn(a, b) {
        var c = K("guide-main");
        var d = J(c, "collapsed");
        if (!En) {
            En = M("guide-notifications-collapsed", c);
        }
        if (d && En) {
            On.push(b);
            G(En, "guide-notification");
            if (!J(a, "guide-notification")) {
                d = md(a);
                ld(En, d);
                G(a, "guide-notification-new");
            }
            var e = M("guide-module-toggle-icon", c);
            G(a, "guide-notification");
            G(e, "guide-notification");
            C(function () {
                G(a, "guide-notification-enabled");
                G(e, "guide-notification-enabled");
                C(function () {
                    H(a, "guide-notification-new");
                }, fj(a));
            }, 0);
            C(function () {
                H(a, "guide-notification-enabled");
                H(e, "guide-notification");
                H(e, "guide-notification-enabled");
            }, 3000);
        }
    }
    function Pn() {
        y(On, function (a) {
            G(a, "guide-notification");
            C(function () {
                G(a, "guide-notification-delayed");
            }, 0);
            C(function () {
                H(a, "guide-notification-delayed");
                var b = M("guide-item", a);
                C(function () {
                    H(a, "guide-notification");
                }, fj(b));
            }, 3000);
        });
        On = [];
    }
    function Qn() {
        if (En) {
            H(En, "guide-notification");
            var a = L("collapsed-guide-notification", En);
            y(a, function (a) {
                H(a.parentNode, "guide-notification");
            });
        }
    }
    var On = [];
    function Rn(a) {
        a = a.width < 1166;
        var b = !Qm;
        if (b && J(document.body, "site-left-aligned")) {
            b = a;
        }
        if ((b && J(document.body, "sidebar-expanded")) || (!b && J(document.body, "sidebar-collapsed"))) {
            if (b) {
                Tc(document.body, "sidebar-expanded", "sidebar-collapsed");
            } else {
                Tc(document.body, "sidebar-collapsed", "sidebar-expanded");
            }
            a = ue({
                expanded: !b,
                "page-class": Om.className
            });
            pf("sidebar-toggled", a, h);
        }
    }
    var Sn = [];
    var Tn = [];
    var Un = p;
    var Vn = "";
    var Wn = p;
    function Xn() {
        var a = parseInt(z("WATCH7_DELAYED_GUIDE"), 10);
        if (a) {
            C(Yn, a);
        } else {
            Zn();
        }
    }
    function Yn() {
        Q("/guide_ajax", {
            method: "POST",
            G: {
                session_token: B("guide_ajax")
            },
            B: function (a, b) {
                if (b) {
                    t("spf.process")(b);
                    Zn();
                }
            }
        });
    }
    function Zn() {
        Om = K("page");
        Pm = K("guide");
        Rm = K("guide-channels");
        Tm = K("guide-container");
        Um = M("guide-view-all", Pm);
        if (Pm) {
            Qm = J(document.body, "guide-collapsed");
            Rm = K("guide-channels");
            Vm.push(V(n, "click", Wm, "collection-save-button"));
            Vm.push(V(n, "click", $m, "collection-delete-button"));
            Vm.push(V(n, "click", an, "subscription-list-item"));
            Vm.push(V(n, "keyup", bn, "subscription-search-input"));
            Vm.push(V(n, "click", dn, "subscription-search-clear"));
            Fn.push(D("guide-add-subscription", Gn));
            Fn.push(D("subscription-unsubscribe-success", Ln));
            Fn.push(D("WATCH_LATER_UPDATED", Mn));
            Fn.push(D("player-watchlater", Mn));
            Fn.push(D("PLAYLIST_UPDATED", Nn));
            Sn.push(V(Pm, "keyup", $n, "guide-quick-filter"));
            Sn.push(V(Pm, "click", ao, "guide-quick-filter-clear"));
            Sn.push(V(Pm, "click", bo, "guide-sort-choice"));
            Sn.push(V(Tm, "click", co, "guide-module-toggle"));
            var a = L("guide-channels-list");
            if (!Qm) {
                y(a, function (a) {
                    Aj(a);
                });
            }
            a = bd(h || window);
            eo(a);
            Tn.push(D("page-resize", eo));
            Tn.push(D("replace-no-subs-promo", fo));
            Tn.push(D("show-subscriptions-promo", go));
            Tn.push(D("update-guide-subs-and-footer", ho));
            if (J(Om, "watch")) {
                Rn(a);
                Tn.push(D("page-resize", Rn));
                Tn.push(D("guide-show-notification", io));
            }
        }
    }
    function jo() {
        U(Sn);
        Sn = [];
        U(Vm);
        Vm = [];
        dc(Fn);
    }
    function ko(a) {
        if ((Qm = a)) {
            Tc(document.body, "guide-expanded", "guide-collapsed");
        } else {
            Tc(document.body, "guide-collapsed", "guide-expanded");
        }
        if (J(Om, "watch") && (Rn(bd(window)), !a && (a = K("watch-context-item-list")))) {
            var b = S(a, "context-playing");
            if ((b = parseInt(b, 10))) {
                ui(si.getInstance(), a, b);
            }
        }
    }
    function $n() {
        var a = M("guide-quick-filter", Pm);
        var b = M("guide-quick-filter-clear", Pm);
        if (Vn != a.value) {
            Vn = a.value;
            vg(b, a.value.length > 0);
            if (Um && !Un) {
                lo();
            } else {
                mo(a, 100);
            }
        }
    }
    function ao() {
        var a = M("guide-quick-filter", Pm);
        var b = M("guide-quick-filter-clear", Pm);
        a.value = "";
        X(b);
        mo(a, 100);
    }
    function mo(a, b) {
        var c = a.value;
        var d = RegExp(c, "i");
        var e = K("guide-channels");
        var f = L("display-name", e);
        var k = p;
        if (c) {
            var l = Kf(Rm).height;
            Rm.style.height = l + "px";
        } else {
            Rm.style.height = "auto";
        }
        var r = 0;
        y(f, function (a) {
            var e = N(a, "guide-item").getAttribute("title");
            var f = d.test(e);
            vg(Ad(a, "li", "guide-channel"), f);
            if (f) {
                k = m;
                r++;
            }
            kd(a);
            if (f && !ta(c)) {
                var f = e.search(d);
                var l = d.exec(e)[0];
                if (f > 0) {
                    var Z = ed("span", "", e.substring(0, f));
                    a.appendChild(Z);
                }
                Z = ed("span", "filter-match", l);
                a.appendChild(Z);
                if (f + l.length < e.length) {
                    e = ed("span", "", e.substring(f + l.length));
                    a.appendChild(e);
                }
            } else {
                td(a, e);
            }
            if (b && r > b) {
                vg(Ad(a, "li", "guide-channel"), p);
            }
        });
        Uc(e, "filter-has-matches", k);
        if (c && !Sm) {
            pf("guide-filter", h, h);
            Sm = m;
        }
    }
    function bo(a) {
        var b = M("guide-sort-button");
        var c = S(b, "guide-sort") || "";
        var d = S(a.currentTarget, "guide-sort") || "";
        if (c != d) {
            Un = p;
            R(b, "guide-sort", d);
            Q("/guide_channels_ajax?action_set_guide_sort=1", {
                method: "POST",
                H: {
                    sort: d
                },
                G: {
                    session_token: B("guide_channels_ajax")
                },
                format: "JSON",
                B: function (a, b) {
                    no(b);
                    var c = L("guide-sort-choice");
                    y(c, function (a) {
                        var b = S(a, "guide-sort");
                        ah.getInstance();
                        a = a.parentNode;
                        var b = d == b;
                        var c = ag("span", "yt-uix-button-icon-wrapper", a);
                        if (!c && b) {
                            var e = ed("span", {
                                "class": "yt-uix-button-icon-wrapper"
                            });
                            var f = ed("div", {
                                "class": "yt-uix-button-icon-dropdown-checked"
                            });
                            e.appendChild(f);
                            ld(a, e);
                        }
                        yg(c, b);
                    });
                }
            });
        }
    }
    function oo() {
        Un = p;
    }
    function no(a) {
        K("guide-subscriptions-container").innerHTML = a.channels;
        In();
        a = L("yt-uix-tooltip-tip-visible");
        y(a, function (a) {
            H(a, "yt-uix-tooltip-tip-visible");
        });
        H(Tm, "filter-loading");
        if ((a = M("guide-quick-filter", Pm))) {
            mo(a, n);
        }
    }
    function lo() {
        var a = M("guide-sort-button");
        var a = S(a, "guide-sort") || "";
        G(Tm, "filter-loading");
        Un = m;
        Q("/guide_channels_ajax?action_load_all_subscriptions=1", {
            method: "POST",
            H: {
                sort: a
            },
            G: {
                session_token: B("guide_channels_ajax")
            },
            format: "JSON",
            B: function (a, c) {
                no(c);
                C(oo, 120000);
            },
            onError: function () {
                Un = p;
            }
        });
    }
    function In() {
        Rm = K("guide-channels");
        L("guide-section", Tm);
        if (!Qm) {
            Aj(Rm);
        }
    }
    function Hn(a) {
        var b = L("guide-item", Pm);
        return Ra(b, function (b) {
            return S(b, "channel-id") == a;
        });
    }
    function co(a) {
        var b = N(a.currentTarget, "guide-module");
        if (S(b, "pending-click") == "true") {
            a.preventDefault();
        } else {
            R(b, "pending-click", "true");
            C(function () {
                Sf(b, "pending-click");
            }, 500);
            if (J(b, "collapsed")) {
                a.preventDefault();
                a = po(b);
                qo(b.id, !a, p);
                Pn();
            } else if (N(a.target, "guide-module-toggle-icon")) {
                a = po(b);
                qo(b.id, !a, p);
            }
        }
    }
    function qo(a, b, c, d) {
        b = {
            "module-id": a,
            expanded: b,
            auto: c,
            "page-class": Om.className,
            notification: d || p
        };
        if (a == "watch-context-container" && (a = S(K("watch-context-container"), "context-type"))) {
            b["context-type"] = a;
        }
        a = ue(b);
        pf("guide-toggled", a, h);
    }
    function po(a) {
        var b = M("guide-module-content", a);
        var c = Vc(a, "collapsed");
        var d = fj(b);
        if (a == K("guide-main")) {
            M("guide-module-toggle-label", a);
            Qn();
        }
        if (c) {
            Jf(b, 0);
            C(function () {
                X(b);
                Jf(b, "auto");
            }, d);
        } else {
            d = Kf(b).height;
            Jf(b, 0);
            Bg(b, "display", "block");
            Jf(b, d);
            Aj(a);
        }
        a = L("guide-module", Tm);
        a = Qa(a, function (a) {
            return J(a, "collapsed");
        });
        ko(a);
        return c;
    }
    function go(a) {
        var b = K("guide-main");
        var c = 0;
        if (J(b, "collapsed")) {
            po(b);
            c = fj(M("guide-module-content", b));
        }
        C(function () {
            var b = K("guide-subscriptions-section");
            var c = id(a);
            jd(b, c);
            G(b, "yt-uix-clickcard");
            R(b, "orientation", "vertical");
            R(b, "position", "topright");
            R(b, "force-position", "true");
            R(b, "click-outside-persists", "true");
            R(b, "card-class", "guide-subscriptions-promo");
            th.getInstance().show(b);
        }, c);
    }
    function eo(a) {
        return (Wn = a = a.width >= 1166);
    }
    function fo() {
        Q("/guide_channels_ajax?action_load_subs_and_footer=1", {
            format: "JSON",
            B: function (a, b) {
                ho(b.channels);
            }
        });
    }
    function ho(a) {
        md(K("guide-subscriptions-promo"));
        K("guide-subs-footer-container").innerHTML = a;
        In();
    }
    function io() {
        var a = K("guide-main");
        if (J(a, "collapsed") && Wn) {
            var b = po(a);
            qo(a.id, !b, m, m);
        }
    }
    function ro() {
        so(function () {});
    }
    function so(a) {
        a = {
            ca: z("WATCH_LATER_VIDEO_ID_TO_LOAD"),
            Jg: "WL",
            oe: h,
            B: a,
            onError: h,
            Q: h
        };
        var b = {
            video_ids: a.ca,
            playlist_id: a.Th || "",
            new_playlist_name: a.Kg || "",
            session_token: B("addto_ajax")
        };
        var c = z("PLAYBACK_ID");
        if (c) {
            b.plid = c;
        }
        c = {};
        if (a.Ig) {
            c["private"] = a.Ig; // backtube: IE8 rejects .private
        }
        if (a.oe) {
            c.feature = a.oe;
        }
        var d = "";
        switch (a.Jg) {
            case "PL":
                d = a.Kg ? "action_add_to_new_playlist" : "action_add_to_playlist";
                break;
            case "FL":
                d = "action_add_to_favorites";
                break;
            case "WL":
                d = "action_add_to_watch_later_list";
        }
        c[d] = 1;
        Q("/addto_ajax", {
            ne: m,
            format: "XML",
            method: "POST",
            H: c,
            G: b,
            Q: a.Q,
            onError: a.onError,
            B: a.B
        });
    }
    function to(a, b, c) {
        this.k = a;
        this.e = b;
        this.j = c;
        this.i = K("logo");
        this.D = Kf(this.i).width;
        a = Zc("map", n, K("logo-container"))[0];
        T(a, "mouseover", u(this.gg, this));
        T(a, "mouseout", u(this.fg, this));
        setTimeout(u(this.hg, this), this.j);
    }
    var uo = 1000 / 30;
    q = to.prototype;
    q.jc = p;
    q.Pc = p;
    q.Uc = p;
    q.gg = function () {
        this.Uc = m;
        if (!this.jc && this.Pc) {
            this.Lc();
        }
    };
    q.fg = function () {
        this.Uc = p;
        if (!this.jc && this.Pc) {
            clearTimeout(this.g);
            this.b = n;
            vo(this, 0);
        }
    };
    function vo(a, b) {
        Bg(a.i, "backgroundPosition", b + "px 0");
    }
    q.Lc = function () {
        this.g = setTimeout(u(this.Lc, this), uo);
        var a = v();
        this.b = this.b || a;
        vo(this, -Math.floor((((a - this.b || 1) % this.e) / this.e) * this.k) * this.D);
    };
    q.hg = function () {
        this.Pc = this.jc = m;
        this.Lc();
        setTimeout(u(this.Ag, this), this.e);
    };
    q.Ag = function () {
        if (!this.Uc) {
            clearTimeout(this.g);
            this.b = n;
            vo(this, 0);
        }
        this.jc = p;
    };
    var wo;
    var xo;
    var yo;
    function zo() {
        if ((wo = K("masthead-appbar"))) {
            xo = K("header");
            yo = K("masthead-positioner");
            Ao.push(D("masthead-mastfeedr-toggle", Bo));
        }
    }
    function Co() {
        U(Do);
        Do = [];
        dc(Ao);
        Ao = [];
        yo = xo = wo = n;
    }
    function Bo() {
        xo.style.marginTop = Kf(yo).height + "px";
    }
    var Do = [];
    var Ao = [];
    var Eo = window;
    var Fo = document;
    var Go = Eo.location;
    function Ho() {}
    var Io = /\[native code\]/;
    function Jo(a, b, c) {
        return (a[b] = a[b] || c);
    }
    function Ko(a) {
        for (var b = 0; b < this.length; b++) {
            if (this[b] === a) {
                return b;
            }
        }
        return -1;
    }
    function Lo(a) {
        a = a.sort();
        var b = [];
        var c = h;
        for (var d = 0; d < a.length; d++) {
            var e = a[d];
            if (e != c) {
                b.push(e);
            }
            c = e;
        }
        return b;
    }
    function Mo() {
        var a;
        if ((a = Object.create) && Io.test(a)) {
            a = a(n);
        } else {
            a = {};
            for (var b in a) {
                a[b] = h;
            }
        }
        return a;
    }
    var No = Jo(Eo, "gapi", {});
    var Oo;
    Oo = Jo(Eo, "___jsl", Mo());
    Jo(Oo, "I", 0);
    Jo(Oo, "hel", 10);
    function Po() {
        var a = Go.href;
        var b;
        if (Oo.dpo) {
            b = Oo.h;
        } else {
            b = Oo.h;
            var c = RegExp("([#].*&|[#])jsh=([^&#]*)", "g");
            var d = RegExp("([?#].*&|[?#])jsh=([^&#]*)", "g");
            if ((a = a && (c.exec(a) || d.exec(a)))) {
                try {
                    b = decodeURIComponent(a[2]);
                } catch (e) {}
            }
        }
        return b;
    }
    function Qo(a) {
        var b = Jo(Oo, "PQ", []);
        Oo.PQ = [];
        var c = b.length;
        if (c === 0) {
            a();
        } else {
            var d = 0;
            var e = function () {
                if (++d === c) {
                    a();
                }
            };
            for (var f = 0; f < c; f++) {
                b[f](e);
            }
        }
    }
    function Ro(a) {
        return Jo(Jo(Oo, "H", Mo()), a, Mo());
    }
    var So = Jo(Oo, "perf", Mo());
    Jo(So, "g", Mo());
    var To = Jo(So, "i", Mo());
    Jo(So, "r", []);
    Mo();
    Mo();
    function Uo(a, b, c) {
        if (b && b.length > 0) {
            b = Vo(b);
            if (c && c.length > 0) {
                b += "___" + Vo(c);
            }
            if (b.length > 28) {
                b = b.substr(0, 28) + (b.length - 28);
            }
            c = b;
            b = Jo(To, "_p", Mo());
            Jo(b, c, Mo())[a] = new Date().getTime();
            b = So.r;
            if (typeof b === "function") {
                b(a, "_p", c);
            } else {
                b.push([a, "_p", c]);
            }
        }
    }
    function Vo(a) {
        return a.join("__").replace(/\./g, "_").replace(/\-/g, "_").replace(/\,/g, "_");
    }
    var Wo = Mo();
    var Xo = [];
    function Yo(a) {
        g(Error("Bad hint" + (a ? ": " + a : "")));
    }
    Xo.push([
        "jsl",
        function (a) {
            for (var b in a) {
                if (Object.prototype.hasOwnProperty.call(a, b)) {
                    var c = a[b];
                    if (typeof c == "object") {
                        Oo[b] = Jo(Oo, b, []).concat(c);
                    } else {
                        Jo(Oo, b, c);
                    }
                }
            }
            if ((b = a.u)) {
                a = Jo(Oo, "us", []);
                a.push(b);
                if ((b = /^https:(.*)$/.exec(b))) {
                    a.push("http:" + b[1]);
                }
            }
        }
    ]);
    var Zo = /^(\/[a-zA-Z0-9_\-]+)+$/;
    var $o = /^[a-zA-Z0-9\-_\.!]+$/;
    var ap = /^gapi\.loaded_[0-9]+$/;
    var bp = /^[a-zA-Z0-9,._-]+$/;
    function cp(a, b, c, d) {
        var e = a.split(";");
        var f = Wo[e.shift()];
        var k = n;
        if (f) {
            k = f(e, b, c, d);
        }
        if (!(b = !k)) {
            b = k;
            c = b.match(dp);
            d = b.match(ep);
            b = !d || d.length !== 1 || !fp.test(b) || !c || c.length !== 1;
        }
        if (b) {
            Yo(a);
        }
        return k;
    }
    function gp(a, b, c, d) {
        function e(a) {
            return encodeURIComponent(a).replace(/%2C/g, ",");
        }
        a = hp(a);
        if (!ap.test(c)) {
            Yo("invalid_callback");
        }
        b = ip(b);
        d = d && d.length ? ip(d) : n;
        return [
            encodeURIComponent(a.ih).replace(/%2C/g, ",").replace(/%2F/g, "/"),
            "/k=",
            e(a.version),
            "/m=",
            e(b),
            d ? "/exm=" + e(d) : "",
            "/rt=j/sv=1/d=1/ed=1",
            a.Be ? "/am=" + e(a.Be) : "",
            a.Ce ? "/rs=" + e(a.Ce) : "",
            "/cb=",
            e(c)
        ].join("");
    }
    function hp(a) {
        if (a.charAt(0) !== "/") {
            Yo("relative path");
        }
        for (var b = a.substring(1).split("/"), c = []; b.length;) {
            a = b.shift();
            if (!a.length || a.indexOf(".") == 0) {
                Yo("empty/relative directory");
            } else if (a.indexOf("=") > 0) {
                b.unshift(a);
                break;
            }
            c.push(a);
        }
        a = {};
        for (var d = 0, e = b.length; d < e; ++d) {
            var f = b[d].split("=");
            var k = decodeURIComponent(f[0]);
            var l = decodeURIComponent(f[1]);
            if (f.length == 2 && !!k && !!l) {
                a[k] = a[k] || l;
            }
        }
        b = "/" + c.join("/");
        if (!Zo.test(b)) {
            Yo("invalid_prefix");
        }
        c = jp(a, "k", m);
        d = jp(a, "am");
        a = jp(a, "rs");
        return {
            ih: b,
            version: c,
            Be: d,
            Ce: a
        };
    }
    function ip(a) {
        var b = [];
        for (var c = 0, d = a.length; c < d; ++c) {
            var e = a[c].replace(/\./g, "_").replace(/-/g, "_");
            if (bp.test(e)) {
                b.push(e);
            }
        }
        return b.join(",");
    }
    function jp(a, b, c) {
        a = a[b];
        if (!a && c) {
            Yo("missing: " + b);
        }
        if (a) {
            if ($o.test(a)) {
                return a;
            }
            Yo("invalid: " + b);
        }
        return n;
    }
    var fp = /^https?:\/\/[a-z0-9_.-]+\.google\.com(:\d+)?\/[a-zA-Z0-9_.,!=\-\/]+$/;
    var ep = /\/cb=/g;
    var dp = /\/\//g;
    function kp() {
        var a = Po();
        if (!a) {
            g(Error("Bad hint"));
        }
        return a;
    }
    Wo.m = function (a, b, c, d) {
        if (!(a = a[0])) {
            Yo("missing_hint");
        }
        return "https://apis.google.com" + gp(a, b, c, d);
    };
    var lp = decodeURI("%73cript");
    function mp(a, b) {
        var c = [];
        for (var d = 0; d < a.length; ++d) {
            var e = a[d];
            if (e && Ko.call(b, e) < 0) {
                c.push(e);
            }
        }
        return c;
    }
    function np(a) {
        if (Fo.readyState != "loading") {
            op(a);
        } else {
            Fo.write("<" + lp + ' src="' + encodeURI(a) + '"></' + lp + ">");
        }
    }
    function op(a) {
        var b = Fo.createElement(lp);
        b.setAttribute("src", a);
        b.async = "true";
        if ((a = Fo.getElementsByTagName(lp)[0])) {
            a.parentNode.insertBefore(b, a);
        } else {
            (Fo.head || Fo.body || Fo.documentElement).appendChild(b);
        }
    }
    function pp(a, b) {
        var c = b && b._c;
        if (c) {
            for (var d = 0; d < Xo.length; d++) {
                var e = Xo[d][0];
                var f = Xo[d][1];
                if (f && Object.prototype.hasOwnProperty.call(c, e)) {
                    f(c[e], a, b);
                }
            }
        }
    }
    function qp(a, b) {
        rp(function () {
            var c;
            c = b === Po() ? Jo(No, "_", Mo()) : Mo();
            c = Jo(Ro(b), "_", c);
            a(c);
        });
    }
    function sp(a, b) {
        var c = b || {};
        if (typeof b == "function") {
            c = {};
            c.callback = b;
        }
        pp(a, c);
        var d = a ? a.split(":") : [];
        var e = c.h || kp();
        var f = Jo(Oo, "ah", Mo());
        if (!f["::"] || !d.length) {
            tp(d || [], c, e);
        } else {
            var k = [];
            for (var l = n; (l = d.shift());) {
                var r = l.split(".");
                var r = f[l] || f[(r[1] && "ns:" + r[0]) || ""] || e;
                var A = (k.length && k[k.length - 1]) || n;
                var I = A;
                if (!A || A.hint != r) {
                    I = {
                        hint: r,
                        Je: []
                    };
                    k.push(I);
                }
                I.Je.push(l);
            }
            var O = k.length;
            if (O > 1) {
                var P = c.callback;
                if (P) {
                    c.callback = function () {
                        if (--O == 0) {
                            P();
                        }
                    };
                }
            }
            while ((d = k.shift())) {
                tp(d.Je, c, d.hint);
            }
        }
    }
    function tp(a, b, c) {
        function d(a, b) {
            if (A) {
                return 0;
            }
            Eo.clearTimeout(r);
            O.push.apply(O, Z);
            var d = ((No || {}).config || {}).update;
            if (d) {
                d(f);
            } else if (f) {
                Jo(Oo, "cu", []).push(f);
            }
            if (b) {
                Uo("me0", a, P);
                try {
                    qp(b, c);
                } finally {
                    Uo("me1", a, P);
                }
            }
            return 1;
        }
        a = Lo(a) || [];
        var e = b.callback;
        var f = b.config;
        var k = b.timeout;
        var l = b.ontimeout;
        var r = n;
        var A = p;
        if ((k && !l) || (!k && l)) {
            g("Timeout requires both the timeout parameter and ontimeout parameter to be set");
        }
        var I = Jo(Ro(c), "r", []).sort();
        var O = Jo(Ro(c), "L", []).sort();
        var P = [].concat(I);
        if (k > 0) {
            r = Eo.setTimeout(function () {
                A = m;
                l();
            }, k);
        }
        var Z = mp(a, O);
        if (Z.length) {
            var Z = mp(a, I);
            var Xa = Jo(Oo, "CP", []);
            var lb = Xa.length;
            Xa[lb] = function (a) {
                function b() {
                    var a = Xa[lb + 1];
                    if (a) {
                        a();
                    }
                }
                function c(b) {
                    Xa[lb] = n;
                    if (d(Z, a)) {
                        Qo(function () {
                            if (e) {
                                e();
                            }
                            b();
                        });
                    }
                }
                if (!a) {
                    return 0;
                }
                Uo("ml1", Z, P);
                if (lb > 0 && Xa[lb - 1]) {
                    Xa[lb] = function () {
                        c(b);
                    };
                } else {
                    c(b);
                }
            };
            if (Z.length) {
                var Ja = "loaded_" + Oo.I++;
                No[Ja] = function (a) {
                    Xa[lb](a);
                    No[Ja] = n;
                };
                a = cp(c, Z, "gapi." + Ja, I);
                I.push.apply(I, Z);
                Uo("ml0", Z, P);
                if (b.sync || Eo.___gapisync) {
                    np(a);
                } else {
                    op(a);
                }
            } else {
                Xa[lb](Ho);
            }
        } else if (d(Z) && e) {
            e();
        }
    }
    function rp(a) {
        if (Oo.hee && Oo.hel > 0) {
            try {
                return a();
            } catch (b) {
                Oo.hel--;
                sp("debug_error", function () {
                    window.___jsl.hefn(b);
                });
            }
        } else {
            return a();
        }
    }
    No.load = function (a, b) {
        return rp(function () {
            return sp(a, b);
        });
    };
    var up = p;
    var vp = -2;
    function wp() {
        if (vp == -2) {
            vp = parseInt(Bi("ACTIVITY", "-1"), 10);
            T(document, "keypress", xp);
            T(document, "click", yp);
            var a = z("LIST_AUTO_PLAY_VALUE");
            if (!a || !(a > 1)) {
                zp();
            }
        }
    }
    function xp() {
        zp();
    }
    function yp() {
        zp();
    }
    function zp() {
        wp();
        var a = v();
        if (!(a - vp < 1000)) {
            vp = a;
            Ai("ACTIVITY", "" + a);
        }
    }
    function Ap() {
        if (vp == -1 || vp == -2) {
            return -1;
        } else {
            return Math.max(v() - vp, 0);
        }
    }
    function Bp(a, b, c, d, e, f) {
        this.b = n;
        this.A = c;
        this.i = a;
        this.D = b;
        this.g = d;
        this.k =
            z("GOOGLEPLUS_HOST") +
            (e != n ? "/u/" + e : "") +
            (f != n ? "/b/" + f : "") +
            "/_/notifications/frame#pid=36";
        this.j = K(a);
    }
    function Cp(a, b, c, d) {
        return {
            onOpen: u(function (a) {
                return a.openInto(c);
            }, a),
            onReady: u(function () {
                if (b.showOnepick && d) {
                    b.showOnepick();
                }
            }, a),
            onClose: function (a) {
                if (b.hideOnepick && d) {
                    b.hideOnepick();
                }
                a.remove();
            }
        };
    }
    function Dp(a, b, c) {
        if (typeof c === "undefined") {
            a[b]();
        } else {
            a[b](c);
        }
    }
    function Ep(a, b) {
        var c = {
            setNotificationWidgetHeight: u(function (a) {
                this.j.style.height = a;
            }, a),
            setNotificationText: u(function (a) {
                this.A(parseInt(a, 10));
            }, a),
            hideNotificationWidget: function () {
                if (b.hideNotificationWidget) {
                    b.hideNotificationWidget();
                }
            },
            openSharebox: function () {},
            onError: function () {}
        };
        a.b = iframes.open(
            a.k,
            {
                style: "iframe-style"
            },
            {
                origin: window.location.protocol + "//" + window.location.hostname,
                source: "yt",
                hl: a.g
            },
            c,
            function () {}
        );
    }
    Bp.prototype.load = function (a) {
        iframes.setHandler("iframe-style", Cp(this, a, this.i, p));
        iframes.setHandler("onepick", Cp(this, a, this.D, m));
        Ep(this, a);
    };
    Bp.prototype.close = function () {
        Dp(this.b, "onHide");
    };
    Bp.prototype.e = function () {
        return bd(window).height - 60 - 20;
    };
    function Fp(a, b) {
        if (b) {
            Dp(a.b, "onActive");
        } else {
            Dp(a.b, "onIdle");
        }
    }
    function Gp(a, b, c) {
        this.g = this.e = p;
        this.k = 0;
        this.C = K("sb-container");
        this.i = K("sb-button-notify");
        this.D = ag("SPAN", "yt-uix-button-content", K("sb-button-notify"));
        this.j = K("sb-onepick-target");
        this.b = new Bp("sb-target", "sb-onepick-target", u(this.cf, this), a, b, c);
        this.b.load({
            hideNotificationWidget: u(this.md, this),
            showOnepick: u(this.bf, this),
            hideOnepick: u(this.af, this)
        });
        this.A = Kf(this.j);
        this.nd();
        T(window, "resize", u(this.nd, this));
        T(window, "click", u(this.md, this));
        wp();
        Xb(u(this.$e, this), 120000);
    }
    q = Gp.prototype;
    q.Hh = function (a) {
        if (this.e) {
            Hp(this);
            Fp(this.b, m);
        } else {
            if (this.g) {
                Ip(this);
            }
            this.b.close();
            Jp(this, m, "notif");
            G(this.i, "sb-notif-clicked");
            var b = this.b;
            var c = {
                maxWidgetHeight: b.e()
            };
            Dp(b.b, "onShowNotificationsOnly", c);
            this.e = m;
            Fp(this.b, p);
        }
        og(a);
    };
    q.Ih = function (a) {
        if (this.g) {
            Ip(this);
        } else {
            if (this.e) {
                Hp(this);
            }
            this.b.close();
            Jp(this, m, "sharebox");
            var b = this.b;
            var c = window.location.href;
            if (c.indexOf("/watch?") != -1) {
                Dp(b.b, "setPrefill", {
                    items: [
                        {
                            type: "http://schema.org/VideoObject",
                            id: c,
                            properties: {
                                url: [c]
                            }
                        }
                    ]
                });
            }
            Dp(b.b, "onShowShareboxOnly", {
                maxWidgetHeight: b.e
            });
            this.g = m;
        }
        og(a);
    };
    function Jp(a, b, c) {
        c = "sb-card-" + c;
        if (b) {
            Tc(a.C, "sb-off", "sb-on");
            G(a.C, c);
        } else {
            Tc(a.C, "sb-on", "sb-off");
            H(a.C, c);
        }
    }
    function Ip(a) {
        Jp(a, p, "sharebox");
        a.g = p;
    }
    function Hp(a) {
        Jp(a, p, "notif");
        a.e = p;
        H(a.i, "sb-notif-clicked");
    }
    q.md = function () {
        if (this.e || this.g) {
            this.b.close();
            Hp(this);
            Ip(this);
            Kp(this);
        }
    };
    q.cf = function (a) {
        this.k = a;
        Kp(this);
    };
    function Kp(a) {
        td(a.D, a.k + "");
        if (a.k == 0) {
            Tc(a.i, "sb-notif-on", "sb-notif-off");
        } else {
            Tc(a.i, "sb-notif-off", "sb-notif-on");
        }
    }
    q.bf = function () {
        Tc(this.j, "sb-off", "sb-on");
    };
    q.af = function () {
        Tc(this.j, "sb-on", "sb-off");
    };
    q.nd = function () {
        var a = Math.max((bd(window).height - this.A.height) / 2, 0);
        vf(this.j, "top", a + "px");
    };
    q.$e = function () {
        if (Ap() > 600000) {
            Fp(this.b, p);
        } else {
            Fp(this.b, m);
        }
    };
    function Lp() {
        sp("iframes", {
            callback: function () {
                var a = K("sb-button-notify");
                var b = K("sb-button-share");
                var c = new Gp(z("SANDBAR_LOCALE"), z("SESSION_INDEX"), z("SANDBAR_DELEGATED_SESSION_ID"));
                T(a, "click", u(c.Hh, c));
                T(b, "click", u(c.Ih, c));
                E("sandbar-init");
            },
            _c: {
                jsl: {
                    h: z("GAPI_HINT_PARAMS")
                }
            }
        });
    }
    function Mp() {
        if (z("SBOX_JS_URL")) {
            var a = t("yt.www.masthead.searchbox.init");
            if (a) {
                a();
            } else {
                Hb(z("SBOX_JS_URL"), function () {
                    t("yt.www.masthead.searchbox.init")();
                });
            }
        }
    }
    function Np() {
        D("subscription-subscribe", Op);
        D("subscription-unsubscribe", Pp);
        D("subscription-batch-subscribe", Qp);
        D("subscription-batch-unsubscribe", Rp);
        D("subscription-pref-email", Sp);
        D("subscription-pref-uploads", Tp);
        D("subscription-prefs", Up);
        D("subscription-batch-pref-email", Vp);
        D("subscription-batch-pref-uploads", Wp);
        D("ypc-purchase-success", Xp);
        D("ypc-subscription-cancel-success", Yp);
    }
    function Op(a, b, c, d) {
        if (b) {
            E("ypc-delayedloader-load", function () {
                E("ypc-init-purchase-for-item", b);
            });
        } else {
            Zp(a, c, d);
        }
    }
    function Pp(a, b, c, d, e) {
        if (c) {
            E("ypc-delayedloader-load", function () {
                E("ypc-subscription-cancel", c);
            });
        } else {
            $p(a, b, d, e);
        }
    }
    function Qp(a) {
        if (a.length) {
            var b = db(a, 0, 40);
            E("subscription-batch-subscribe-loading", b);
            aq("subscription-subscribe-loading", b);
            var c = {};
            c.session_token = B("subscription_ajax");
            c.a = b.join(",");
            var d = function () {
                E("subscription-batch-subscribe-loaded", b);
                aq("subscription-subscribe-loaded", b);
            };
            Q("/subscription_ajax?action_create_subscription_to_all=1", {
                method: "POST",
                G: c,
                B: function (c, f) {
                    d();
                    var k = f.response;
                    var l = k.id;
                    if (fa(l) && l.length == b.length) {
                        var r = {};
                        y(l, function (a, c) {
                            r[b[c]] = a;
                        });
                        E("subscription-batch-subscribe-success", r);
                        jb(r, function (a, b) {
                            E("subscription-subscribe-success", b, a);
                        });
                        if ((k = k.guide_notification_html_content)) {
                            E("guide-add-subscription", k);
                        }
                        if (a.length) {
                            Qp(a);
                        }
                    }
                },
                onError: function () {
                    d();
                    E("subscription-batch-subscribe-failure", b);
                    aq("subscription-subscribe-failure", b);
                }
            });
        }
    }
    function Rp(a) {
        if (!qb(a)) {
            var b = nb(a);
            var c = db(b, 0, 40);
            var d = [];
            y(c, function (b) {
                d.push(a[b]);
            });
            var e = {};
            y(b, function (b) {
                e[b] = a[b];
            });
            E("subscription-batch-unsubscribe-loading", c);
            aq("subscription-unsubscirbe-loading", c);
            b = {};
            b.session_token = B("subscription_ajax");
            b.s = d.join(",");
            var f = function () {
                E("subscription-batch-unsubscribe-loaded", c);
                aq("subscription-unsubscribe-loaded", c);
            };
            Q("/subscription_ajax?action_remove_subscriptions=1", {
                method: "POST",
                G: b,
                B: function () {
                    f();
                    E("subscription-batch-unsubscribe-success", c);
                    aq("subscription-unsubscribe-success", c);
                    if (!qb(e)) {
                        Rp(e);
                    }
                },
                onError: function () {
                    f();
                    E("subscription-batch-unsubscribe-failure", c);
                    aq("subscription-unsubscribe-failure", c);
                }
            });
        }
    }
    function Sp(a, b, c) {
        bq(a, b, n, c);
    }
    function Tp(a, b, c) {
        bq(a, n, b, c);
    }
    function Vp(a, b, c) {
        cq(a, b, n, c);
    }
    function Wp(a, b, c) {
        cq(a, n, b, c);
    }
    function Up(a, b, c, d) {
        bq(a, b, c, d);
    }
    function Xp(a, b, c, d) {
        a = a.subscriptionElement || n;
        if ((b = b.subscriptionId)) {
            E("subscription-subscribe-success", d, b, a);
        }
    }
    function Yp(a, b) {
        E("subscription-unsubscribe-success", a.itemId, a.subscriptionElement || n);
        if (b) {
            E("subscription-batch-unsubscribe-success", b);
            aq("subscription-unsubscribe-success", b);
            aq("subscription-enable-ypc", b);
        }
    }
    function Zp(a, b, c) {
        E("subscription-subscribe-loading", a);
        var d = {};
        d.c = a;
        var e = {};
        e.session_token = B("subscription_ajax");
        var f = z("PLAYBACK_ID");
        if (f) {
            e.plid = f;
        }
        if (c) {
            dq("/subscription_ajax?action_create_subscription_to_channel=1", d, c);
        }
        Q("/subscription_ajax?action_create_subscription_to_channel=1", {
            method: "POST",
            H: d,
            G: e,
            B: function (c, d) {
                var e = d.response;
                E("subscription-subscribe-success", a, e.id, b);
                if (e.show_feed_privacy_dialog) {
                    E("SHOW-FEED-PRIVACY-SUBSCRIBE-DIALOG", a);
                }
                if ((e = e.guide_notification_html_content)) {
                    E("guide-add-subscription", e);
                }
            },
            onError: function () {
                E("subscription-subscribe-failure", a);
            },
            ka: function () {
                E("subscription-subscribe-loaded", a);
            }
        });
        hf("subscribe", a);
    }
    function $p(a, b, c, d) {
        E("subscription-unsubscirbe-loading", a);
        var e = {};
        e.session_token = B("subscription_ajax");
        e.s = b;
        if ((b = z("PLAYBACK_ID"))) {
            e.plid = b;
        }
        if (d) {
            dq("/subscription_ajax?action_remove_subscriptions=1", {}, d);
        }
        Q("/subscription_ajax?action_remove_subscriptions=1", {
            method: "POST",
            G: e,
            B: function () {
                E("subscription-unsubscribe-success", a, c);
            },
            onError: function () {
                E("subscription-unsubscribe-failure", a);
            },
            ka: function () {
                E("subscription-unsubscribe-loaded", a);
            }
        });
        hf("unsubscribe", a);
    }
    function bq(a, b, c, d) {
        if (b !== n || c !== n) {
            E("subscription-prefs-loading", a);
            var e = {};
            e.session_token = B("subscription_ajax");
            e.subscription_id = a;
            if (b !== n) {
                e.email_on_upload = b;
            }
            if (c !== n) {
                e.modify_uploads_only = m;
                e.uploads_only = c;
            }
            Q("/subscription_ajax?action_update_subscription_preferences=1", {
                method: "POST",
                G: e,
                B: function () {
                    E("subscription-prefs-success", a);
                },
                onError: function () {
                    if (d) {
                        d();
                    }
                    E("subscription-prefs-failure", a);
                },
                ka: function () {
                    E("subscription-prefs-loaded", a);
                }
            });
        }
    }
    function cq(a, b, c, d) {
        if (a.length && (b !== n || c !== n)) {
            var e = db(a, 0, 40);
            E("subscription-batch-prefs-loading", e);
            var f = {};
            f.session_token = B("subscription_ajax");
            f.s = e.join(",");
            if (b !== n) {
                f.email_on_upload = b;
            }
            if (c !== n) {
                f.uploads_only = c;
            }
            var k = function () {
                E("subscription-batch-prefs-loaded", e);
            };
            Q("/subscription_ajax?action_update_subscription_preferences_batch=1", {
                method: "POST",
                G: f,
                B: function () {
                    k();
                    E("subscription-batch-prefs-success", e);
                    if (a.length) {
                        cq(a, b, c, d);
                    }
                },
                onError: function () {
                    k();
                    if (d) {
                        d();
                    }
                    E("subscription-batch-prefs-failure", e);
                }
            });
        }
    }
    function aq(a, b) {
        y(b, function (b) {
            E(a, b);
        });
    }
    function dq(a, b, c) {
        a = xe(a, b);
        c = se(c);
        Di(a, c);
    }
    function eq(a, b, c) {
        this.e = a;
        if (!(a = b || n)) {
            a = fq(this.e);
        }
        a = sa("__%s__", "(" + a.join("|") + ")");
        this.g = RegExp(a, "g");
        this.b = c || {};
    }
    var gq = /__([a-z]+(?:_[a-z]+)*)__/g;
    function hq() {
        var a = K(K("pyv-afc-ads-template")).innerHTML;
        var a = a.replace(/^\s*(\x3c!--\s*)?/, "");
        var a = a.replace(/(\s*--\x3e)?\s*$/, "");
        return new eq(a, h, h);
    }
    function fq(a) {
        var b = [];
        var c = {};
        a.replace(gq, function (a, e) {
            if (!(e in c)) {
                c[e] = m;
                b.push(e);
            }
        });
        return b;
    }
    function iq(a, b, c, d) {
        var e = u(function (a, e) {
            if (c) {
                e = c(e);
            }
            if (d) {
                return b[e] || this.b[e] || "";
            } else {
                return wa(b[e] || this.b[e] || "");
            }
        }, a);
        return a.e.replace(a.g, e);
    }
    function jq(a, b, c) {
        var d = new eq(z("WATCH_CONTEXT_CONTAINER_TEMPLATE"));
        var e = new eq(z("WATCH_CONTEXT_VIDEO_TEMPLATE"));
        var f = new eq(z("WATCH_CONTEXT_PLAYLIST_TEMPLATE"));
        var k = new eq(z("WATCH_CONTEXT_APPBAR_TEMPLATE"));
        var l = a.clickindex;
        var r = a.type;
        var A = [];
        y(a.items, function (a, b) {
            var c;
            var d = b == l;
            switch (a.type) {
                case "playlist":
                    c = kq(a, f, d, r);
                    break;
                case "video":
                    c = lq(a, e, d, r);
            }
            if (c) {
                A.push(c);
            }
        });
        if (A.length) {
            var I = A.length;
            var A = A.join("");
            var d = mq(a, d, A);
            if (c) {
                c.innerHTML = nq(a, k, I);
            }
            b.innerHTML = d;
            R(b, "context-type", r);
            if ((a = K("context-image"))) {
                b = S(a, "context-image");
                a.src = b;
            }
        }
    }
    function mq(a, b, c) {
        var d = {};
        jb(oq, function (b, c) {
            d[b] = a[c];
        });
        d.container_classes = "context-" + a.type + (a.image ? " context-has-image" : "");
        var e = "";
        if (Jh.test(a.source)) {
            e = "rtl";
        } else if (Ih.test(a.source)) {
            e = "ltr";
        }
        d.title_dir = e;
        d.item_list = "__item_list__";
        d.feature = "g-context-" + a.type;
        if (a.subsource) {
            d.headline = a.source;
            d.more_from = a.subsource;
        } else {
            d.headline = a.type == "search" ? $b("WATCH_CONTEXT_MORE_RESULTS") : $b("WATCH_CONTEXT_MORE_FROM");
            d.more_from = a.source;
        }
        return iq(b, d).replace("__item_list__", c);
    }
    function nq(a, b, c) {
        var d = {};
        jb(oq, function (b, c) {
            d[b] = a[c];
        });
        d.item_count = c;
        c = "";
        if (Jh.test(a.source)) {
            c = "rtl";
        } else if (Ih.test(a.source)) {
            c = "ltr";
        }
        d.title_dir = c;
        if (a.subsource) {
            d.headline = a.source;
            d.more_from = a.subsource;
        } else {
            d.headline = a.type == "search" ? $b("WATCH_CONTEXT_MORE_RESULTS") : $b("WATCH_CONTEXT_MORE_FROM");
            d.more_from = a.source;
        }
        return iq(b, d);
    }
    function kq(a, b, c, d) {
        var e = {};
        jb(pq, function (b, c) {
            e[b] = a[c];
        });
        e.playlist_video_id = a.videos[0];
        if (d == "channel") {
            e.action_username = "";
        }
        e.item_classes = "";
        e.item_classes = a.actionverb ? e.item_classes + " show-action" : e.item_classes + " show-username";
        if (c) {
            e.item_classes += " context-playing";
        }
        e.feature = "g-context-" + d;
        return iq(b, e);
    }
    function lq(a, b, c, d) {
        var e = {};
        jb(qq, function (b, c) {
            e[b] = a[c];
        });
        if (d == "channel") {
            e.action_username = "";
        }
        e.item_classes = "";
        e.item_classes = a.actionverb
            ? e.item_classes + " show-action"
            : d == "channel"
              ? e.item_classes + " show-viewcount"
              : e.item_classes + " show-username";
        if (c) {
            e.item_classes += " context-playing";
        }
        e.feature = "g-context-" + d;
        return iq(b, e);
    }
    var oq = {
        clickindex: "click_index",
        link: "back_link",
        image: "image",
        source: "source",
        subsource: "subsource"
    };
    var pq = {
        actionuser: "action_username",
        actionuserthumb: "action_user_thumb",
        actionuserurl: "action_user_url",
        actionverb: "action_verb",
        count: "video_count",
        countlabel: "video_count_label",
        id: "playlist_id",
        listthumb: "list_thumb",
        title: "playlist_title",
        user: "user_name",
        videos: n
    };
    var qq = {
        actionuser: "action_username",
        actionuserthumb: "action_user_thumb",
        actionuserurl: "action_user_url",
        actionverb: "action_verb",
        id: "video_id",
        time: "video_time",
        title: "video_title",
        user: "user_name",
        videothumb: "video_thumb",
        views: "view_count"
    };
    function rq(a, b, c) {
        W(a);
        if (c) {
            W(c);
        }
        C(function () {
            G(a, "context-visible");
            if (c) {
                G(c, "context-visible");
            }
        }, 0);
        sq();
        if (b) {
            R(a, "start-open", "true");
        }
        if (z("WATCH_CONTEXT_GEN204")) {
            var d = S(a, "context-type");
            var d = d ? "context-type=" + d : "";
            if (b) {
                pf("context-rendered-open", d, h);
            } else {
                pf("context-rendered-closed", d, h);
            }
        }
    }
    function tq(a) {
        var b = L("guide-context-item", K("watch-context-item-list"));
        y(b, function (b, d) {
            if (d == a) {
                G(b, "context-playing");
            } else {
                H(b, "context-playing");
            }
        });
    }
    function sq() {
        var a = K("watch-context-item-list");
        var a = vi(si.getInstance(), a);
        y(a, function (a) {
            Aj(a);
        });
    }
    function uq(a) {
        a = a || {};
        this.url = a.url || "";
        this.urlV8 = a.url_v8 || "";
        this.urlV9As2 = a.url_v9as2 || "";
        this.args = a.args || rb(vq);
        this.assets = a.assets || {};
        this.attrs = a.attrs || rb(wq);
        this.params = a.params || rb(xq);
        this.minVersion = a.min_version || "8.0.0";
        this.fallback = a.fallback || n;
        this.fallbackMessage = a.fallbackMessage || n;
        this.html5 = !!a.html5;
        this.disable = a.disable || {};
    }
    var vq = {
        enablejsapi: 1
    };
    var wq = {};
    var xq = {
        allowscriptaccess: "always",
        allowfullscreen: "true",
        bgcolor: "#000000"
    };
    function yq(a) {
        if (!(a instanceof uq)) {
            a = new uq(a);
        }
        return a;
    }
    uq.prototype.M = function () {
        var a = new uq();
        var b;
        for (b in this) {
            var c = this[b];
            if (da(c) == "object") {
                a[b] = rb(c);
            } else {
                a[b] = c;
            }
        }
        return a;
    };
    function zq() {
        var a = new Pe();
        if (a && a.isAvailable()) {
            this.b = new Re(a);
        }
    }
    x(zq, Kb);
    zq.prototype.b = n;
    function Aq(a) {
        var b = {
            volume: 100,
            muted: p,
            nonNormalized: 100
        };
        if (a.b) {
            var c = {};
            try {
                c = a.b.get("yt-player-volume") || {};
            } catch (d) {
                a.b.remove("yt-player-volume");
            }
            b.volume = isNaN(c.volume) ? 100 : Math.min(Math.max(c.volume, 0), 100);
            b.nonNormalized = isNaN(c.nonNormalized) ? b.volume : c.nonNormalized;
            b.muted = c.muted == h ? p : c.muted;
        }
        return b;
    }
    zq.prototype.S = function () {
        this.b = n;
        zq.P.S.call(this);
    };
    function Bq() {
        this.b = [];
        Cq(this);
    }
    ca(Bq);
    q = Bq.prototype;
    q.la = 0;
    q.jb = 0;
    q.Vb = 0;
    q.bd = "";
    q.Oa = 0;
    q.load = function (a) {
        if (this.Oa >= 3) {
            a(this);
        } else {
            this.b.push(a);
        }
    };
    q.getVersion = function () {
        return [this.la, this.jb, this.Vb];
    };
    function Dq(a, b, c, d) {
        b = typeof b == "string" ? b.split(".") : [b, c, d];
        b[0] = parseInt(b[0], 10) || 0;
        b[1] = parseInt(b[1], 10) || 0;
        b[2] = parseInt(b[2], 10) || 0;
        return a.la > b[0] || (a.la == b[0] && a.jb > b[1]) || (a.la == b[0] && a.jb == b[1] && a.Vb >= b[2]);
    }
    function Eq(a) {
        if (
            (a.bd.indexOf("Gnash") > -1 && a.bd.indexOf("AVM2") == -1) ||
            (a.la == 9 && a.jb == 1) ||
            (a.la == 9 && a.jb == 0 && a.Vb == 1)
        ) {
            return p;
        } else {
            return a.la >= 9;
        }
    }
    function Fq(a) {
        if (navigator.userAgent.indexOf("Sony/COM2") > -1 && !Dq(a, 9, 1, 58)) {
            return p;
        } else {
            return m;
        }
    }
    function Cq(a) {
        if (a.Oa < 3) {
            if (a.Oa < 1) {
                var b = t("window.navigator.plugins");
                var c = t("window.navigator.mimeTypes");
                var b = b && b["Shockwave Flash"];
                var c = c && c["application/x-shockwave-flash"];
                var c = (b && c && c.enabledPlugin && b.description) || "";
                if ((b = c)) {
                    var d = b.indexOf("Shockwave Flash");
                    if (d >= 0) {
                        b = b.substr(d + 15);
                    }
                    var d = b.split(" ");
                    var e = "";
                    var b = "";
                    for (var f = 0, k = d.length; f < k; f++) {
                        if (e) {
                            if (b) {
                                break;
                            } else {
                                b = d[f];
                            }
                        } else {
                            e = d[f];
                        }
                    }
                    e = e.split(".");
                    d = parseInt(e[0], 10) || 0;
                    e = parseInt(e[1], 10) || 0;
                    f = 0;
                    if (b.charAt(0) == "r" || b.charAt(0) == "d") {
                        f = parseInt(b.substr(1), 10) || 0;
                    }
                    b = [d, e, f];
                } else {
                    b = [0, 0, 0];
                }
                a.bd = c;
                c = b;
                a.la = c[0];
                a.jb = c[1];
                a.Vb = c[2];
                a.Oa = 1;
                if (a.la > 0) {
                    Gq(a);
                } else {
                    Cq(a);
                }
            } else if (a.Oa < 2) {
                Hq(a);
            } else {
                Gq(a);
            }
        }
    }
    q.Ke = function (a) {
        if (a) {
            a = a.split(" ")[1].split(",");
            a = [parseInt(a[0], 10) || 0, parseInt(a[1], 10) || 0, parseInt(a[2], 10) || 0];
        } else {
            a = [0, 0, 0];
        }
        this.la = a[0];
        this.jb = a[1];
        this.Vb = a[2];
        this.Oa = 2;
        if (this.la > 0) {
            Gq(this);
        } else {
            Cq(this);
        }
    };
    function Gq(a) {
        if (a.Oa < 3) {
            a.Oa = 3;
            for (var b = 0, c = a.b.length; b < c; b++) {
                a.b[b](a);
            }
            a.b = [];
        }
    }
    function Hq(a) {
        function b() {
            if (c && "GetVariable" in c) {
                try {
                    d = c.GetVariable("$version");
                } catch (a) {
                    d = "";
                }
            }
            if (d || r >= 10) {
                if (e && f) {
                    e.removeChild(f);
                }
                l(d || "");
            } else {
                r++;
                C(b, 10);
            }
        }
        var c;
        var d;
        var e;
        var f;
        if (bc) {
            try {
                c = new ActiveXObject("ShockwaveFlash.ShockwaveFlash");
            } catch (k) {
                c = n;
            }
            if (!c) {
                a.Ke("");
            }
        } else {
            e = document.getElementsByTagName("body")[0];
            f = document.createElement("object");
            f.setAttribute("type", "application/x-shockwave-flash");
            c = e.appendChild(f);
        }
        var l = u(a.Ke, a);
        var r = 0;
        C(b, 0);
    }
    function Iq(a, b, c) {
        if ((a = K(a)) && b && c) {
            c = yq(c);
            var d = rb(c.attrs);
            d.tabindex = 0;
            var e = rb(c.params);
            e.flashvars = ue(c.args);
            if (bc) {
                d.classid = "clsid:D27CDB6E-AE6D-11cf-96B8-444553540000";
                e.movie = b;
                b = document.createElement("object");
                for (var f in d) {
                    b.setAttribute(f, d[f]);
                }
                for (f in e) {
                    d = document.createElement("param");
                    d.setAttribute("name", f);
                    d.setAttribute("value", e[f]);
                    b.appendChild(d);
                }
            } else {
                d.type = "application/x-shockwave-flash";
                d.src = b;
                b = document.createElement("embed");
                for (f in d) {
                    b.setAttribute(f, d[f]);
                }
                for (f in e) {
                    b.setAttribute(f, e[f]);
                }
            }
            e = document.createElement("div");
            e.appendChild(b);
            a.innerHTML = e.innerHTML;
        }
    }
    function Jq(a, b) {
        a = K(a);
        b = yq(b);
        if (window != window.top) {
            var c = n;
            if (document.referrer) {
                c = document.referrer.substring(0, 128);
            }
            b.args.framer = c;
        }
        Kq(function (c) {
            if (Dq(c, b.minVersion) || z("IS_OPERA_MINI")) {
                c = (Eq(c) && b.url) || (Fq(c) && b.urlV9As2) || b.urlV8 || b.url;
                Iq(a, c, b);
            } else {
                Lq(a, b, c);
            }
        });
    }
    function Mq(a, b, c) {
        if (a) {
            a = yq(a);
            var d = !!b;
            var e = K(a.attrs.id);
            var f = e ? e.parentNode : n;
            if (!e || !f) {
                C(function () {
                    Mq(a, b, c);
                }, 50);
            } else {
                if (window != window.top) {
                    var k = n;
                    if (document.referrer) {
                        var l = document.referrer.substring(0, 128);
                        if (!ze(l)) {
                            k = l;
                        }
                    } else {
                        k = "unknown";
                    }
                    if (k) {
                        d = m;
                        a.args.framer = k;
                    }
                }
                Kq(function (b) {
                    if (Dq(b, a.minVersion) || z("IS_OPERA_MINI")) {
                        var k = (Eq(b) && a.url) || (Fq(b) && a.urlV9As2) || a.urlV8 || a.url;
                        var l = "";
                        if (!(navigator.userAgent.indexOf("Sony/COM2") > -1)) {
                            l = e.getAttribute("src") || e.movie;
                        }
                        if (l != k || d) {
                            Iq(f, k, a);
                        }
                        if (mc ? !Dq(b, 11, 2) : lc ? !Dq(b, 11, 3) : !Eq(b)) {
                            b = K("flash10-promo-div");
                            k = bj(Xi.getInstance(), ej.Mh);
                            if (b && !k) {
                                W(b);
                            }
                        }
                    } else {
                        Lq(f, a, b);
                    }
                    if (c) {
                        c();
                    }
                });
            }
        }
    }
    function Lq(a, b, c) {
        if (c.la == 0 && b.fallback) {
            b.fallback();
        } else if (c.la == 0 && b.fallbackMessage) {
            b.fallbackMessage();
        } else {
            a.innerHTML =
                '<div id="flash-upgrade">' +
                $b(
                    "FLASH_UPGRADE",
                    h,
                    'You need to upgrade your Adobe Flash Player to watchthis video. <br> <a href="http://get.adobe.com/flashplayer/">Download it from Adobe.</a>'
                ) +
                "</div>";
        }
    }
    function Kq(a) {
        Bq.getInstance().load(function (b) {
            Xi.getInstance().set("fv", b.getVersion().join("."));
            dj();
            a(b);
        });
    }
    var Nq;
    var Oq;
    var Pq;
    var Qq;
    var Rq;
    var Sq;
    var Tq;
    Tq = Sq = Rq = Qq = Pq = Oq = Nq = p;
    var Uq = nc();
    if (Uq) {
        if (Uq.indexOf("Firefox") != -1) {
            Nq = m;
        } else if (Uq.indexOf("Camino") != -1) {
            Oq = m;
        } else if (Uq.indexOf("iPhone") != -1 || Uq.indexOf("iPod") != -1) {
            Pq = m;
        } else if (Uq.indexOf("iPad") != -1) {
            Qq = m;
        } else if (Uq.indexOf("Android") != -1) {
            Rq = m;
        } else if (Uq.indexOf("Chrome") != -1) {
            Sq = m;
        } else if (Uq.indexOf("Safari") != -1) {
            Tq = m;
        }
    }
    var Vq = Nq;
    var Wq = Oq;
    var Xq = Pq;
    var Yq = Qq;
    var Zq = Rq;
    var $q = Sq;
    var ar = Tq;
    function br() {
        var a = nc();
        if (!a ? 0 : a.toLowerCase().indexOf("android 2.2") >= 0) {
            return m;
        }
        a = t("yt.player.utils.videoElement_");
        if (!a) {
            a = document.createElement("video");
            w("yt.player.utils.videoElement_", a);
        }
        try {
            return (
                !!a &&
                !!a.canPlayType &&
                (!!a.canPlayType('video/mp4; codecs="avc1.42001E, mp4a.40.2"') ||
                    !!a.canPlayType('video/webm; codecs="vp8.0, vorbis"'))
            );
        } catch (b) {
            return p;
        }
    }
    function cr(a) {
        if (a) {
            this.name = a.name;
            this.Ba = a.screenId;
            this.za = a.loungeToken;
            this.ta = a.dialId || "";
        }
    }
    q = cr.prototype;
    q.name = "";
    q.Ba = "";
    q.za = "";
    q.ta = "";
    q.Ie = function () {
        return {
            key: this.Ba,
            name: this.name
        };
    };
    function dr(a) {
        return {
            name: a.name,
            screenId: a.Ba,
            loungeToken: a.za,
            dialId: a.ta
        };
    }
    function er(a) {
        if (a) {
            this.id = a.id || "";
            this.name = a.name || "";
            this.status = a.status || "UNKNOWN";
        }
    }
    er.prototype.id = "";
    er.prototype.name = "";
    er.prototype.status = "UNKNOWN";
    er.prototype.Ie = function () {
        return {
            key: this.id,
            name: this.name
        };
    };
    function fr() {
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (a) {
            var b = (Math.random() * 16) | 0;
            return (a == "x" ? b : (b & 3) | 8).toString(16);
        });
    }
    function gr(a, b) {
        return Ra(a, function (a) {
            return a.key == b;
        });
    }
    function hr(a) {
        return Oa(a, function (a) {
            return a.Ie();
        });
    }
    function ir(a) {
        return Oa(a, function (a) {
            return {
                id: a.id,
                name: a.name,
                status: a.status
            };
        });
    }
    function jr(a) {
        return Oa(a, function (a) {
            return new er(a);
        });
    }
    function kr(a, b) {
        if (!a && !b) {
            return m;
        } else if (!a || !b) {
            return p;
        } else {
            return a.id == b.id && a.name == b.name;
        }
    }
    function lr(a, b) {
        return Ra(a, function (a) {
            return a.id == b;
        });
    }
    function mr(a) {
        return Oa(a, function (a) {
            return dr(a);
        });
    }
    function nr(a) {
        return Oa(a, function (a) {
            return new cr(a);
        });
    }
    function or(a, b) {
        if (!a && !b) {
            return m;
        } else if (!a || !b) {
            return p;
        } else {
            return a.Ba == b.Ba;
        }
    }
    function pr(a, b) {
        if (!a && !b) {
            return m;
        } else if (!a || !b) {
            return p;
        } else {
            return a.Ba == b.Ba && a.za == b.za && a.name == b.name && a.ta == b.ta;
        }
    }
    function qr(a, b) {
        return Ra(a, function (a) {
            return or(a, b);
        });
    }
    function rr(a, b) {
        return Ra(a, function (a) {
            return b == a.Ba || b == a.ta;
        });
    }
    function sr() {
        var a = Bi("remote_sid") || bf("yt-remote-session-id");
        if (!a) {
            a = fr();
        }
        $e("yt-remote-session-id", a);
        return a;
    }
    function tr(a) {
        return a + "-" + sr();
    }
    function ur(a) {
        Ai("remote_sid", sr());
        $e(tr("yt-remote-session-screen"), a, 600);
    }
    function vr() {
        var a = tr("yt-remote-session-screen");
        if (af) {
            af.remove(a);
        }
        if (Ze) {
            Ze.remove(a);
        }
        Ci("remote_sid");
    }
    function wr(a) {
        $e(tr("yt-remote-session-player-context"), a, 30);
    }
    function xr() {
        var a = tr("yt-remote-session-player-context");
        if (af) {
            af.remove(a);
        }
        if (Ze) {
            Ze.remove(a);
        }
    }
    function yr() {
        return bf("yt-remote-app-screens") || [];
    }
    function zr() {
        return bf("yt-remote-online-screens") || [];
    }
    function Ar(a) {
        $e("yt-remote-online-dial-devices", a, 30);
    }
    function Br() {
        return bf("yt-remote-online-dial-devices") || [];
    }
    function Cr() {
        var a = nr(zr());
        var b = jr(Br());
        var b = Na(b, function (b) {
            return !rr(a, b.id);
        });
        return hr(ab(a, b));
    }
    function Dr() {
        this.A = new Nb();
        Lb(this, qa(Mb, this.A));
    }
    x(Dr, Kb);
    Dr.prototype.Z = function (a, b, c) {
        if (!this.D) {
            this.A.Z(a, b, c);
        }
    };
    Dr.prototype.Ja = function (a, b, c) {
        if (!this.D) {
            this.A.Ja(a, b, c);
        }
    };
    Dr.prototype.K = function (a, b) {
        if (!this.D) {
            this.A.K.apply(this.A, arguments);
        }
    };
    function Er(a) {
        if (a) {
            this.id = a.id || a.name;
            this.name = a.name;
            this.type = a.type || "REMOTE_CONTROL";
        }
    }
    Er.prototype.id = "";
    Er.prototype.name = "";
    Er.prototype.type = "REMOTE_CONTROL";
    function Fr() {
        var a;
        if ("cast" in window) {
            a = window.cast || {};
            a = "ActivityStatus" in a && "Api" in a && "IApi" in a && "LaunchRequest" in a && "Receiver" in a;
        } else {
            a = p;
        }
        if (!a) {
            return p;
        }
        if ((a = Gr())) {
            return m;
        }
        a = new cast.Api();
        Hr(a);
        a.addReceiverListener("YouTube", Ir);
        return m;
    }
    function Ir(a) {
        a = ir(jr(a));
        Va(Jr);
        cb(Jr, a);
        E("yt-remote-dial-device-list-update", jr(Jr));
    }
    function Kr(a, b) {
        if (b.status == "running" && b.activityId) {
            a.status = "RUNNING";
            Lr[a.id] = b.activityId;
        } else {
            a.status = b.status == "error" ? "ERROR" : "UNKNOWN";
            delete Lr[a.id];
        }
        E("yt-remote-dial-device-status-update", a);
    }
    function Mr(a, b) {
        if (b.status == "stopped") {
            a.status = "STOPPED";
            delete Lr[a.id];
        } else {
            a.status = b.status == "error" ? "ERROR" : "UNKNOWN";
        }
        E("yt-remote-dial-device-status-update", a);
    }
    function Nr(a) {
        var b = jr(Jr);
        return (
            Ra(b, function (b) {
                return b.id == a;
            }) || n
        );
    }
    function Or(a) {
        var b = Nr(a);
        var c = Gr();
        if (b && c && a in Lr) {
            c.stopActivity(Lr[a], qa(Mr, b));
        }
    }
    function Gr() {
        return t("yt.remote.dialapi.api_");
    }
    function Hr(a) {
        w("yt.remote.dialapi.api_", a);
    }
    var Jr = t("yt.remote.dialapi.devices_") || [];
    w("yt.remote.dialapi.devices_", Jr);
    var Lr = t("yt.remote.dialapi.activities_") || {};
    w("yt.remote.dialapi.activities_", Lr);
    function Pr() {
        this.e = {};
        this.Xb = this;
    }
    x(Pr, Kb);
    Pr.prototype[Tl] = m;
    q = Pr.prototype;
    q.Xc = n;
    q.addEventListener = function (a, b, c, d) {
        $l(this, a, b, c, d);
    };
    q.removeEventListener = function (a, b, c, d) {
        dm(this, a, b, c, d);
    };
    function Qr(a, b) {
        var c;
        var d = a.Xc;
        if (d) {
            c = [];
            var e = 1;
            for (; d; d = d.Xc) {
                c.push(d);
                ++e;
            }
        }
        var d = a.Xb;
        var e = b;
        var f = e.type || e;
        if (ha(e)) {
            e = new Rl(e, d);
        } else if (e instanceof Rl) {
            e.target = e.target || d;
        } else {
            var k = e;
            var e = new Rl(f, d);
            tb(e, k);
        }
        var k = m;
        var l;
        if (c) {
            for (var r = c.length - 1; !e.Qa && r >= 0; r--) {
                l = e.currentTarget = c[r];
                k = Rr(l, f, m, e) && k;
            }
        }
        if (!e.Qa) {
            l = e.currentTarget = d;
            k = Rr(l, f, m, e) && k;
            if (!e.Qa) {
                k = Rr(l, f, p, e) && k;
            }
        }
        if (c) {
            for (r = 0; !e.Qa && r < c.length; r++) {
                l = e.currentTarget = c[r];
                k = Rr(l, f, p, e) && k;
            }
        }
    }
    q.S = function () {
        Pr.P.S.call(this);
        var a = 0;
        var b;
        for (b in this.e) {
            for (var c = this.e[b], d = 0; d < c.length; d++) {
                ++a;
                delete Wl[c[d].key];
                c[d].removed = m;
            }
            c.length = 0;
        }
        this.Xc = n;
    };
    q.Yb = function (a, b, c, d) {
        var e;
        e = this.e[a] || (this.e[a] = []);
        var f = Sr(e, b, c, d);
        if (f > -1) {
            a = e[f];
            a.Ab = p;
            e = a;
        } else {
            a = new Vl(b, n, this, a, !!c, d);
            a.Ab = p;
            e.push(a);
            e = a;
        }
        return e;
    };
    q.Tc = function (a, b, c, d) {
        if (!(a in this.e)) {
            return p;
        }
        a = this.e[a];
        b = Sr(a, b, c, d);
        if (b > -1) {
            c = a[b];
            delete Wl[c.key];
            c.removed = m;
            return Za(a, b);
        } else {
            return p;
        }
    };
    function gm(a, b) {
        var c = b.type;
        if (!(c in a.e)) {
            return p;
        }
        if ((c = Ya(a.e[c], b))) {
            delete Wl[b.key];
            b.removed = m;
        }
        return c;
    }
    function Rr(a, b, c, d) {
        if (!(b in a.e)) {
            return m;
        }
        var e = m;
        b = bb(a.e[b]);
        for (var f = 0; f < b.length; ++f) {
            var k = b[f];
            if (k && !k.removed && k.capture == c) {
                if (k.Ab) {
                    gm(a, k);
                }
                e = k.handleEvent(d) !== p && e;
            }
        }
        return e && d.de != p;
    }
    function Sr(a, b, c, d) {
        for (var e = 0; e < a.length; ++e) {
            var f = a[e];
            if (f.Na == b && f.capture == !!c && f.Nb == d) {
                return e;
            }
        }
        return -1;
    }
    function Tr(a, b) {
        this.e = new Xd(a);
        this.b = b ? Ud : Td;
    }
    Tr.prototype.stringify = function (a) {
        return Wd(this.e, a);
    };
    Tr.prototype.parse = function (a) {
        return this.b(a);
    };
    function Ur(a, b) {
        Pr.call(this);
        this.b = a || 1;
        this.i = b || Vr;
        this.j = u(this.Pf, this);
        this.k = v();
    }
    x(Ur, Pr);
    Ur.prototype.g = p;
    var Vr = s;
    q = Ur.prototype;
    q.na = n;
    function Wr(a, b) {
        a.b = b;
        if (a.na && a.g) {
            a.stop();
            a.start();
        } else if (a.na) {
            a.stop();
        }
    }
    q.Pf = function () {
        if (this.g) {
            var a = v() - this.k;
            if (a > 0 && a < this.b * 0.8) {
                this.na = this.i.setTimeout(this.j, this.b - a);
            } else {
                if (this.na) {
                    this.i.clearTimeout(this.na);
                    this.na = n;
                }
                Qr(this, "tick");
                if (this.g) {
                    this.na = this.i.setTimeout(this.j, this.b);
                    this.k = v();
                }
            }
        }
    };
    q.start = function () {
        this.g = m;
        if (!this.na) {
            this.na = this.i.setTimeout(this.j, this.b);
            this.k = v();
        }
    };
    q.stop = function () {
        this.g = p;
        if (this.na) {
            this.i.clearTimeout(this.na);
            this.na = n;
        }
    };
    q.S = function () {
        Ur.P.S.call(this);
        this.stop();
        delete this.i;
    };
    function Xr(a, b, c) {
        this.i = a;
        this.g = b;
        this.e = c;
        this.b = u(this.of, this);
    }
    x(Xr, Kb);
    q = Xr.prototype;
    q.tc = p;
    q.vb = n;
    q.stop = function () {
        if (this.vb) {
            Vr.clearTimeout(this.vb);
            this.vb = n;
            this.tc = p;
        }
    };
    q.S = function () {
        Xr.P.S.call(this);
        this.stop();
    };
    q.of = function () {
        this.vb = n;
        if (this.tc) {
            this.tc = p;
            Yr(this);
        }
    };
    function Yr(a) {
        var b;
        b = a.b;
        var c = a.g;
        if (!ja(b)) {
            if (b && typeof b.handleEvent == "function") {
                b = u(b.handleEvent, b);
            } else {
                g(Error("Invalid listener argument"));
            }
        }
        b = c > 2147483647 ? -1 : Vr.setTimeout(b, c || 0);
        a.vb = b;
        a.i.call(a.e);
    }
    function Zr(a) {
        this.e = a;
        this.b = {};
    }
    x(Zr, Kb);
    var $r = [];
    q = Zr.prototype;
    q.Yb = function (a, b, c, d, e) {
        if (!fa(b)) {
            $r[0] = b;
            b = $r;
        }
        for (var f = 0; f < b.length; f++) {
            var k = $l(a, b[f], c || this, d || p, e || this.e || this);
            this.b[k.key] = k;
        }
        return this;
    };
    q.Tc = function (a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                this.Tc(a, b[f], c, d, e);
            }
        } else {
            e = e || this.e || this;
            d = !!d;
            c = am(c || this);
            t: if (a && a[Tl]) {
                a = a.e[b];
                b = -1;
                if (a) {
                    b = Sr(a, c, d, e);
                }
                e = b > -1 ? a[b] : n;
            } else {
                if ((a = em(a, b, d))) {
                    for (b = 0; b < a.length; b++) {
                        if (!a[b].removed && a[b].Na == c && a[b].capture == d && a[b].Nb == e) {
                            e = a[b];
                            break t;
                        }
                    }
                }
                e = n;
            }
            if (e) {
                fm(e);
                delete this.b[e.key];
            }
        }
        return this;
    };
    q.removeAll = function () {
        jb(this.b, fm);
        this.b = {};
    };
    q.S = function () {
        Zr.P.S.call(this);
        this.removeAll();
    };
    q.handleEvent = function () {
        g(Error("EventHandler.handleEvent not implemented"));
    };
    function as() {}
    as.prototype.b = n;
    var bs;
    function cs() {}
    x(cs, as);
    function ds(a) {
        if ((a = es(a))) {
            return new ActiveXObject(a);
        } else {
            return new XMLHttpRequest();
        }
    }
    function fs(a) {
        var b = {};
        if (es(a)) {
            b[0] = m;
            b[1] = m;
        }
        return b;
    }
    function es(a) {
        if (!a.e && typeof XMLHttpRequest == "undefined" && typeof ActiveXObject != "undefined") {
            for (
                var b = ["MSXML2.XMLHTTP.6.0", "MSXML2.XMLHTTP.3.0", "MSXML2.XMLHTTP", "Microsoft.XMLHTTP"], c = 0;
                c < b.length;
                c++
            ) {
                var d = b[c];
                try {
                    new ActiveXObject(d);
                    return (a.e = d);
                } catch (e) {}
            }
            g(Error("Could not create ActiveXObject. ActiveX might be disabled, or MSXML might not be installed"));
        }
        return a.e;
    }
    bs = new cs();
    function gs(a, b, c, d, e) {
        this.e = a;
        this.b = b;
        this.j = c;
        this.g = d;
        this.i = e || 1;
        this.A = 45000;
        this.D = new Zr(this);
        this.k = new Ur();
        Wr(this.k, 250);
    }
    q = gs.prototype;
    q.Sa = n;
    q.wa = p;
    q.wb = n;
    q.Sc = n;
    q.Db = n;
    q.tb = n;
    q.Ga = n;
    q.ga = n;
    q.pb = n;
    q.W = n;
    q.Gb = 0;
    q.qa = n;
    q.nb = n;
    q.Ua = n;
    q.Cb = -1;
    q.sd = m;
    q.Ya = p;
    q.Bc = 0;
    q.$b = n;
    function hs(a, b) {
        switch (a) {
            case 0:
                return "Non-200 return code (" + b + ")";
            case 1:
                return "XMLHTTP failure (no data)";
            case 2:
                return "HttpConnection timeout";
            default:
                return "Unknown error";
        }
    }
    var is = {};
    var js = {};
    q = gs.prototype;
    q.setTimeout = function (a) {
        this.A = a;
    };
    function ks(a, b, c) {
        a.tb = 1;
        a.Ga = Wk(b.M());
        a.pb = c;
        a.F = m;
        ls(a, n);
    }
    function ms(a, b, c, d, e) {
        a.tb = 1;
        a.Ga = Wk(b.M());
        a.pb = n;
        a.F = c;
        if (e) {
            a.sd = p;
        }
        ls(a, d);
    }
    function ls(a, b) {
        a.Db = v();
        ns(a);
        a.ga = a.Ga.M();
        Uk(a.ga, "t", a.i);
        a.Gb = 0;
        a.W = a.e.Fc(a.e.dc() ? b : n);
        if (a.Bc > 0) {
            a.$b = new Xr(u(a.td, a, a.W), a.Bc);
        }
        a.D.Yb(a.W, "readystatechange", a.gf);
        var c = a.Sa ? rb(a.Sa) : {};
        if (a.pb) {
            a.nb = "POST";
            c["Content-Type"] = "application/x-www-form-urlencoded";
            os(a.W, a.ga, a.nb, a.pb, c);
        } else {
            a.nb = "GET";
            if (a.sd && !tc) {
                c.Connection = "close";
            }
            os(a.W, a.ga, a.nb, n, c);
        }
        a.e.pa(1);
        var d = a.pb;
        if (d) {
            var c = "";
            for (var d = d.split("&"), e = 0; e < d.length; e++) {
                var f = d[e].split("=");
                if (f.length > 1) {
                    var k = f[0];
                    var f = f[1];
                    var l = k.split("_");
                    var c = l.length >= 2 && l[1] == "type" ? c + (k + "=" + f + "&") : c + (k + "=redacted&");
                }
            }
        } else {
            c = n;
        }
        a.b.info("XMLHTTP REQ (" + a.g + ") [attempt " + a.i + "]: " + a.nb + "\n" + a.ga + "\n" + c);
    }
    q.gf = function (a) {
        a = a.target;
        var b = this.$b;
        if (b && ps(a) == 3) {
            this.b.info("Throttling readystatechange.");
            if (!b.vb) {
                Yr(b);
            } else {
                b.tc = m;
            }
        } else {
            this.td(a);
        }
    };
    q.td = function (a) {
        try {
            if (a == this.W) {
                t: {
                    var b = ps(this.W);
                    var c = this.W.A;
                    var d = qs(this.W);
                    if ((F && !Hc(10)) || (tc && !Gc("420+"))) {
                        if (b < 4) {
                            break t;
                        }
                    } else if (b < 3 || (b == 3 && !rc && !rs(this.W))) {
                        break t;
                    }
                    if (!this.Ya && b == 4 && c != 7) {
                        if (c == 8 || d <= 0) {
                            this.e.pa(3);
                        } else {
                            this.e.pa(2);
                        }
                    }
                    ss(this);
                    var e = qs(this.W);
                    this.Cb = e;
                    var f = rs(this.W);
                    if (!f) {
                        this.b.info("No response text for uri " + this.ga + " status " + e);
                    }
                    this.wa = e == 200;
                    this.b.info(
                        "XMLHTTP RESP (" +
                            this.g +
                            ") [ attempt " +
                            this.i +
                            "]: " +
                            this.nb +
                            "\n" +
                            this.ga +
                            "\n" +
                            b +
                            " " +
                            e
                    );
                    if (this.wa) {
                        if (b == 4) {
                            ts(this);
                        }
                        if (this.F) {
                            us(this, b, f);
                            if (rc && b == 3) {
                                this.D.Yb(this.k, "tick", this.df);
                                this.k.start();
                            }
                        } else {
                            vs(this.b, this.g, f, n);
                            ws(this, f);
                        }
                        if (this.wa && !this.Ya) {
                            if (b == 4) {
                                this.e.ac(this);
                            } else {
                                this.wa = p;
                                ns(this);
                            }
                        }
                    } else {
                        this.Ua = e == 400 && f.indexOf("Unknown SID") > 0 ? 3 : 0;
                        xs();
                        ts(this);
                        ys(this);
                    }
                }
            }
        } catch (k) {
            this.b.info("Failed call to OnXmlHttpReadyStateChanged_");
            if (this.W && rs(this.W)) {
                rs(this.W);
            }
        } finally {
        }
    };
    function us(a, b, c) {
        for (var d = m; !a.Ya && a.Gb < c.length;) {
            var e = zs(a, c);
            if (e == js) {
                if (b == 4) {
                    a.Ua = 4;
                    xs();
                    d = p;
                }
                vs(a.b, a.g, n, "[Incomplete Response]");
                break;
            } else if (e == is) {
                a.Ua = 4;
                xs();
                vs(a.b, a.g, c, "[Invalid Chunk]");
                d = p;
                break;
            } else {
                vs(a.b, a.g, e, n);
                ws(a, e);
            }
        }
        if (b == 4 && c.length == 0) {
            a.Ua = 1;
            xs();
            d = p;
        }
        a.wa = a.wa && d;
        if (!d) {
            vs(a.b, a.g, c, "[Invalid Chunked Response]");
            ts(a);
            ys(a);
        }
    }
    q.df = function () {
        var a = ps(this.W);
        var b = rs(this.W);
        if (this.Gb < b.length) {
            ss(this);
            us(this, a, b);
            if (this.wa && a != 4) {
                ns(this);
            }
        }
    };
    function zs(a, b) {
        var c = a.Gb;
        var d = b.indexOf("\n", c);
        if (d == -1) {
            return js;
        }
        c = Number(b.substring(c, d));
        if (isNaN(c)) {
            return is;
        }
        d += 1;
        if (d + c > b.length) {
            return js;
        }
        var e = b.substr(d, c);
        a.Gb = d + c;
        return e;
    }
    function As(a, b) {
        a.Db = v();
        ns(a);
        var c = b ? window.location.hostname : "";
        a.ga = a.Ga.M();
        Tk(a.ga, "DOMAIN", c);
        Tk(a.ga, "t", a.i);
        try {
            a.qa = new ActiveXObject("htmlfile");
        } catch (d) {
            ts(a);
            a.Ua = 7;
            xs();
            ys(a);
            return;
        }
        var e = "<html><body>";
        if (b) {
            e += '<script>document.domain="' + c + '"</script>';
        }
        e += "</body></html>";
        a.qa.open();
        a.qa.write(e);
        a.qa.close();
        a.qa.parentWindow.m = u(a.jf, a);
        a.qa.parentWindow.d = u(a.wd, a, m);
        a.qa.parentWindow.rpcClose = u(a.wd, a, p);
        c = a.qa.createElement("div");
        a.qa.parentWindow.document.body.appendChild(c);
        c.innerHTML = '<iframe src="' + a.ga + '"></iframe>';
        a.b.info("TRIDENT REQ (" + a.g + ") [ attempt " + a.i + "]: GET\n" + a.ga);
        a.e.pa(1);
    }
    q.jf = function (a) {
        Bs(u(this.Rh, this, a), 0);
    };
    q.Rh = function (a) {
        if (!this.Ya) {
            var b = this.b;
            b.info("TRIDENT TEXT (" + this.g + "): " + Cs(b, a));
            ss(this);
            ws(this, a);
            ns(this);
        }
    };
    q.wd = function (a) {
        Bs(u(this.Qh, this, a), 0);
    };
    q.Qh = function (a) {
        if (!this.Ya) {
            this.b.info("TRIDENT TEXT (" + this.g + "): " + a ? "success" : "failure");
            ts(this);
            this.wa = a;
            this.e.ac(this);
            this.e.pa(4);
        }
    };
    function Ds(a) {
        a.Ya = m;
        ts(a);
    }
    function ns(a) {
        a.Sc = v() + a.A;
        Es(a, a.A);
    }
    function Es(a, b) {
        if (a.wb != n) {
            g(Error("WatchDog timer not null"));
        }
        a.wb = Bs(u(a.th, a), b);
    }
    function ss(a) {
        if (a.wb) {
            s.clearTimeout(a.wb);
            a.wb = n;
        }
    }
    q.th = function () {
        this.wb = n;
        var a = v();
        if (a - this.Sc >= 0) {
            this.b.info("TIMEOUT: " + this.ga);
            if (this.tb != 2) {
                this.e.pa(3);
            }
            ts(this);
            this.Ua = 2;
            xs();
            ys(this);
        } else {
            Es(this, this.Sc - a);
        }
    };
    function ys(a) {
        if (!a.e.ae() && !a.Ya) {
            a.e.ac(a);
        }
    }
    function ts(a) {
        ss(a);
        Mb(a.$b);
        a.$b = n;
        a.k.stop();
        a.D.removeAll();
        if (a.W) {
            var b = a.W;
            a.W = n;
            if (b.b && b.g) {
                Fs(b, "Aborting");
                b.g = p;
                b.i = m;
                b.b.abort();
                b.i = p;
                b.A = 7;
                Qr(b, "complete");
                Qr(b, "abort");
                Gs(b);
            }
            b.dispose();
        }
        if (a.qa) {
            a.qa = n;
        }
    }
    function ws(a, b) {
        try {
            a.e.be(a, b);
            a.e.pa(4);
        } catch (c) {}
    }
    function Hs() {}
    function vs(a, b, c, d) {
        a.info("XMLHTTP TEXT (" + b + "): " + Cs(a, c) + (d ? " " + d : ""));
    }
    function Is(a, b) {
        a.info(b);
    }
    Hs.prototype.info = function () {};
    function Cs(a, b) {
        if (!b || b == "y2f%") {
            return b;
        }
        try {
            var c = Ud(b);
            if (c) {
                for (var d = 0; d < c.length; d++) {
                    if (fa(c[d])) {
                        var e = c[d];
                        if (!(e.length < 2)) {
                            var f = e[1];
                            if (fa(f) && !(f.length < 1)) {
                                var k = f[0];
                                if (k != "noop" && k != "stop") {
                                    for (var l = 1; l < f.length; l++) {
                                        f[l] = "";
                                    }
                                }
                            }
                        }
                    }
                }
            }
            return Vd(c);
        } catch (r) {
            a.info("Exception parsing expected JS array - probably was not JS");
            return b;
        }
    }
    function Js(a, b, c, d, e) {
        Is(new Hs(), "TestLoadImageWithRetries: " + e);
        if (d == 0) {
            c(p);
        } else {
            var f = e || 0;
            d--;
            Ks(a, b, function (e) {
                if (e) {
                    c(m);
                } else {
                    s.setTimeout(function () {
                        Js(a, b, c, d, f);
                    }, f);
                }
            });
        }
    }
    function Ks(a, b, c) {
        var d = new Hs();
        d.info("TestLoadImage: loading " + a);
        var e = new Image();
        e.onload = function () {
            try {
                d.info("TestLoadImage: loaded");
                Ls(e);
                c(m);
            } catch (a) {}
        };
        e.onerror = function () {
            try {
                d.info("TestLoadImage: error");
                Ls(e);
                c(p);
            } catch (a) {}
        };
        e.onabort = function () {
            try {
                d.info("TestLoadImage: abort");
                Ls(e);
                c(p);
            } catch (a) {}
        };
        e.ontimeout = function () {
            try {
                d.info("TestLoadImage: timeout");
                Ls(e);
                c(p);
            } catch (a) {}
        };
        s.setTimeout(function () {
            if (e.ontimeout) {
                e.ontimeout();
            }
        }, b);
        e.src = a;
    }
    function Ls(a) {
        a.onload = n;
        a.onerror = n;
        a.onabort = n;
        a.ontimeout = n;
    }
    function Ms(a, b) {
        this.b = a;
        this.e = b;
        this.g = new Tr(n, m);
    }
    q = Ms.prototype;
    q.Hc = n;
    q.ha = n;
    q.ic = p;
    q.Ed = n;
    q.hc = n;
    q.Nc = n;
    q.Rc = n;
    q.ia = n;
    q.$a = -1;
    q.Jb = n;
    q.Kb = n;
    q.connect = function (a) {
        this.Rc = a;
        a = Ns(this.b, this.Rc);
        xs();
        this.Ed = v();
        var b = this.b.F;
        if (b != n) {
            this.Jb = b[0];
            if ((this.Kb = b[1])) {
                this.ia = 1;
                Os(this);
            } else {
                this.ia = 2;
                Ps(this);
            }
        } else {
            Uk(a, "MODE", "init");
            this.ha = new gs(this, this.e, h, h, h);
            this.ha.Sa = this.Hc;
            ms(this.ha, a, p, n, m);
            this.ia = 0;
        }
    };
    function Os(a) {
        var b = Qs(a.b, a.Kb, "/mail/images/cleardot.gif");
        Wk(b);
        Js(b.toString(), 5000, u(a.og, a), 3, 2000);
        a.pa(1);
    }
    q.og = function (a) {
        if (a) {
            this.ia = 2;
            Ps(this);
        } else {
            xs();
            var b = this.b;
            b.b.info("Test Connection Blocked");
            b.Da = b.Ma.$a;
            Rs(b, 9);
        }
        if (a) {
            this.pa(2);
        }
    };
    function Ps(a) {
        a.e.info("TestConnection: starting stage 2");
        var b = a.b.L;
        if (b != n) {
            a.e.info("TestConnection: skipping stage 2, precomputed result is " + b ? "Buffered" : "Unbuffered");
            xs();
            if (b) {
                xs();
                Ss(a.b, a, p);
            } else {
                xs();
                Ss(a.b, a, m);
            }
        } else {
            a.ha = new gs(a, a.e, h, h, h);
            a.ha.Sa = a.Hc;
            b = Ts(a.b, a.Jb, a.Rc);
            xs();
            if (!F || Hc(10)) {
                Uk(b, "TYPE", "xmlhttp");
                ms(a.ha, b, p, a.Jb, p);
            } else {
                Uk(b, "TYPE", "html");
                var c = a.ha;
                a = Boolean(a.Jb);
                c.tb = 3;
                c.Ga = Wk(b.M());
                As(c, a);
            }
        }
    }
    q.Fc = function (a) {
        return this.b.Fc(a);
    };
    q.ae = function () {
        return p;
    };
    q.be = function (a, b) {
        this.$a = a.Cb;
        if (this.ia == 0) {
            this.e.info("TestConnection: Got data for stage 1");
            if (b) {
                try {
                    var c = this.g.parse(b);
                } catch (d) {
                    Us(this.b, this);
                    return;
                }
                this.Jb = c[0];
                this.Kb = c[1];
            } else {
                this.e.info("TestConnection: Null responseText");
                Us(this.b, this);
            }
        } else if (this.ia == 2) {
            if (this.ic) {
                xs();
                this.Nc = v();
            } else if (b == "11111") {
                xs();
                this.ic = m;
                this.hc = v();
                c = this.hc - this.Ed;
                if (!F || Hc(10) || c < 500) {
                    this.$a = 200;
                    Ds(this.ha);
                    this.e.info("Test connection succeeded; using streaming connection");
                    xs();
                    Ss(this.b, this, m);
                }
            } else {
                xs();
                this.hc = this.Nc = v();
                this.ic = p;
            }
        }
    };
    q.ac = function () {
        this.$a = this.ha.Cb;
        if (this.ha.wa) {
            if (this.ia == 0) {
                this.e.info("TestConnection: request complete for initial check");
                if (this.Kb) {
                    this.ia = 1;
                    Os(this);
                } else {
                    this.ia = 2;
                    Ps(this);
                }
            } else if (this.ia == 2) {
                this.e.info("TestConnection: request complete for stage 2");
                var a = p;
                if ((a = !F || Hc(10) ? this.ic : this.Nc - this.hc < 200 ? p : m)) {
                    this.e.info("Test connection succeeded; using streaming connection");
                    xs();
                    Ss(this.b, this, m);
                } else {
                    this.e.info("Test connection failed; not using streaming");
                    xs();
                    Ss(this.b, this, p);
                }
            }
        } else {
            this.e.info("TestConnection: request failed, in state " + this.ia);
            if (this.ia == 0) {
                xs();
            } else if (this.ia == 2) {
                xs();
            }
            Us(this.b, this);
        }
    };
    q.dc = function () {
        return this.b.dc();
    };
    q.pa = function (a) {
        this.b.pa(a);
    };
    function Vs(a) {
        Pr.call(this);
        this.headers = new Ld();
        this.k = a || n;
        this.g = p;
        this.V = this.b = n;
        this.ua = this.L = "";
        this.A = 0;
        this.i = this.ea = this.F = this.$ = p;
        this.j = n;
        this.Ca = "";
        this.lb = p;
    }
    x(Vs, Pr);
    var Ws = /^https?$/i;
    var Xs = ["POST", "PUT", "DELETE"];
    function os(a, b, c, d, e) {
        if (a.b) {
            g(Error("[goog.net.XhrIo] Object is active with another request=" + a.L + "; newUri=" + b));
        }
        c = c ? c.toUpperCase() : "GET";
        a.L = b;
        a.ma = "";
        a.A = 0;
        a.ua = c;
        a.$ = p;
        a.g = m;
        a.b = a.k ? ds(a.k) : ds(bs);
        a.V = a.k ? a.k.b || (a.k.b = fs(a.k)) : bs.b || (bs.b = fs(bs));
        a.b.onreadystatechange = u(a.va, a);
        try {
            ce(Fs(a, "Opening Xhr"));
            a.ea = m;
            a.b.open(c, b, m);
            a.ea = p;
        } catch (f) {
            ce(Fs(a, "Error opening Xhr: " + f.message));
            Ys(a, f);
            return;
        }
        b = d || "";
        var k = a.headers.M();
        if (e) {
            Kd(e, function (a, b) {
                k.set(b, a);
            });
        }
        e = Ra(k.Ka(), Zs);
        d = s.FormData && b instanceof s.FormData;
        if (Ta(Xs, c) && !e && !d) {
            k.set("Content-Type", "application/x-www-form-urlencoded;charset=utf-8");
        }
        Kd(
            k,
            function (a, b) {
                this.b.setRequestHeader(b, a);
            },
            a
        );
        if (a.Ca) {
            a.b.responseType = a.Ca;
        }
        if ("withCredentials" in a.b) {
            a.b.withCredentials = a.lb;
        }
        try {
            if (a.j) {
                Vr.clearTimeout(a.j);
                a.j = n;
            }
            ce(Fs(a, "Sending request"));
            a.F = m;
            a.b.send(b);
            a.F = p;
        } catch (l) {
            ce(Fs(a, "Send error: " + l.message));
            Ys(a, l);
        }
    }
    function Zs(a) {
        return a.toLowerCase() == "content-type";
    }
    function Ys(a, b) {
        a.g = p;
        if (a.b) {
            a.i = m;
            a.b.abort();
            a.i = p;
        }
        a.ma = b;
        a.A = 5;
        $s(a);
        Gs(a);
    }
    function $s(a) {
        if (!a.$) {
            a.$ = m;
            Qr(a, "complete");
            Qr(a, "error");
        }
    }
    Vs.prototype.S = function () {
        if (this.b) {
            if (this.g) {
                this.g = p;
                this.i = m;
                this.b.abort();
                this.i = p;
            }
            Gs(this, m);
        }
        Vs.P.S.call(this);
    };
    Vs.prototype.va = function () {
        if (!this.ea && !this.F && !this.i) {
            this.Ac();
        } else {
            at(this);
        }
    };
    Vs.prototype.Ac = function () {
        at(this);
    };
    function at(a) {
        if (a.g && typeof aa != "undefined") {
            if (a.V[1] && ps(a) == 4 && qs(a) == 2) {
                Fs(a, "Local request error detected and ignored");
            } else if (a.F && ps(a) == 4) {
                Vr.setTimeout(u(a.va, a), 0);
            } else {
                Qr(a, "readystatechange");
                if (ps(a) == 4) {
                    Fs(a, "Request complete");
                    a.g = p;
                    try {
                        var b = qs(a);
                        var c;
                        var d;
                        t: switch (b) {
                            case 200:
                            case 201:
                            case 202:
                            case 204:
                            case 206:
                            case 304:
                            case 1223:
                                d = m;
                                break t;
                            default:
                                d = p;
                        }
                        if (!(c = d)) {
                            var e;
                            if ((e = b === 0)) {
                                var f = fe(String(a.L))[1] || n;
                                if (!f && self.location) {
                                    var k = self.location.protocol;
                                    var f = k.substr(0, k.length - 1);
                                }
                                e = !Ws.test(f ? f.toLowerCase() : "");
                            }
                            c = e;
                        }
                        if (c) {
                            Qr(a, "complete");
                            Qr(a, "success");
                        } else {
                            a.A = 6;
                            var l;
                            try {
                                l = ps(a) > 2 ? a.b.statusText : "";
                            } catch (r) {
                                l = "";
                            }
                            a.ma = l + " [" + qs(a) + "]";
                            $s(a);
                        }
                    } finally {
                        Gs(a);
                    }
                }
            }
        }
    }
    function Gs(a, b) {
        if (a.b) {
            var c = a.b;
            var d = a.V[0] ? ba : n;
            a.b = n;
            a.V = n;
            if (a.j) {
                Vr.clearTimeout(a.j);
                a.j = n;
            }
            if (!b) {
                Qr(a, "ready");
            }
            try {
                c.onreadystatechange = d;
            } catch (e) {}
        }
    }
    function ps(a) {
        if (a.b) {
            return a.b.readyState;
        } else {
            return 0;
        }
    }
    function qs(a) {
        try {
            if (ps(a) > 2) {
                return a.b.status;
            } else {
                return -1;
            }
        } catch (b) {
            return -1;
        }
    }
    function rs(a) {
        try {
            if (a.b) {
                return a.b.responseText;
            } else {
                return "";
            }
        } catch (b) {
            return "";
        }
    }
    function Fs(a, b) {
        return b + " [" + a.ua + " " + a.L + " " + qs(a) + "]";
    }
    function bt(a, b, c) {
        this.A = a || n;
        this.e = 1;
        this.g = [];
        this.i = [];
        this.b = new Hs();
        this.k = new Tr(n, m);
        this.F = b || n;
        this.L = c != n ? c : n;
    }
    function ct(a, b) {
        this.b = a;
        this.map = b;
        this.Q = n;
    }
    q = bt.prototype;
    q.Ob = n;
    q.ba = n;
    q.T = n;
    q.Cc = n;
    q.bc = n;
    q.vd = n;
    q.fc = n;
    q.Eb = 0;
    q.xf = 0;
    q.aa = n;
    q.La = n;
    q.Ea = n;
    q.ab = n;
    q.Ma = n;
    q.ec = n;
    q.mb = -1;
    q.Dd = -1;
    q.Da = -1;
    q.Fb = 0;
    q.ub = 0;
    q.Wa = 8;
    var dt = new Pr();
    function et(a) {
        Rl.call(this, "statevent", a);
    }
    x(et, Rl);
    function ft(a) {
        Rl.call(this, "timingevent", a);
    }
    x(ft, Rl);
    function gt(a) {
        Rl.call(this, "serverreachability", a);
    }
    x(gt, Rl);
    q = bt.prototype;
    q.connect = function (a, b, c, d, e) {
        this.b.info("connect()");
        xs();
        this.Cc = b;
        this.Ob = c || {};
        if (d && ea(e)) {
            this.Ob.OSID = d;
            this.Ob.OAID = e;
        }
        this.b.info("connectTest_()");
        if (m) {
            this.Ma = new Ms(this, this.b);
            this.Ma.Hc = n;
            this.Ma.g = this.k;
            this.Ma.connect(a);
        }
    };
    function ht(a) {
        if (a.Ma) {
            var b = a.Ma;
            if (b.ha) {
                Ds(b.ha);
                b.ha = n;
            }
            b.$a = -1;
            a.Ma = n;
        }
        if (a.T) {
            Ds(a.T);
            a.T = n;
        }
        if (a.Ea) {
            s.clearTimeout(a.Ea);
            a.Ea = n;
        }
        it(a);
        if (a.ba) {
            Ds(a.ba);
            a.ba = n;
        }
        if (a.La) {
            s.clearTimeout(a.La);
            a.La = n;
        }
    }
    q.ae = function () {
        return this.e == 0;
    };
    function jt(a) {
        if (!a.ba && !a.La) {
            a.La = Bs(u(a.Hd, a), 0);
            a.Fb = 0;
        }
    }
    q.Hd = function (a) {
        this.La = n;
        this.b.info("startForwardChannel_");
        if (this.e == 1) {
            if (!a) {
                this.b.info("open_()");
                this.Eb = Math.floor(Math.random() * 100000);
                a = this.Eb++;
                var b = new gs(this, this.b, "", a, h);
                b.Sa = n;
                var c = kt(this);
                var d = this.bc.M();
                Tk(d, "RID", a);
                if (this.A) {
                    Tk(d, "CVER", this.A);
                }
                lt(this, d);
                ks(b, d, c);
                this.ba = b;
                this.e = 2;
            }
        } else if (this.e == 3) {
            if (a) {
                mt(this, a);
            } else if (this.g.length == 0) {
                this.b.info("startForwardChannel_ returned: nothing to send");
            } else if (!this.ba) {
                mt(this);
                this.b.info("startForwardChannel_ finished, sent request");
            }
        }
    };
    function mt(a, b) {
        var c;
        var d;
        if (b) {
            if (a.Wa > 6) {
                a.g = a.i.concat(a.g);
                a.i.length = 0;
                c = a.Eb - 1;
                d = kt(a);
            } else {
                c = b.g;
                d = b.pb;
            }
        } else {
            c = a.Eb++;
            d = kt(a);
        }
        var e = a.bc.M();
        Tk(e, "SID", a.j);
        Tk(e, "RID", c);
        Tk(e, "AID", a.mb);
        lt(a, e);
        c = new gs(a, a.b, a.j, c, a.Fb + 1);
        c.Sa = n;
        c.setTimeout(Math.round(10000) + Math.round(Math.random() * 10000));
        a.ba = c;
        ks(c, e, d);
    }
    function lt(a, b) {
        if (a.aa) {
            var c = a.aa.xe(a);
            if (c) {
                Kd(c, function (a, c) {
                    Tk(b, c, a);
                });
            }
        }
    }
    function kt(a) {
        var b = Math.min(a.g.length, 1000);
        var c = ["count=" + b];
        var d;
        if (a.Wa > 6 && b > 0) {
            d = a.g[0].b;
            c.push("ofs=" + d);
        } else {
            d = 0;
        }
        for (var e = 0; e < b; e++) {
            var f = a.g[e].b;
            var k = a.g[e].map;
            var f = a.Wa <= 6 ? e : f - d;
            try {
                Kd(k, function (a, b) {
                    c.push("req" + f + "_" + b + "=" + encodeURIComponent(a));
                });
            } catch (l) {
                c.push("req" + f + "_type=" + encodeURIComponent("_badmap"));
            }
        }
        a.i = a.i.concat(a.g.splice(0, b));
        return c.join("&");
    }
    function nt(a) {
        if (!a.T && !a.Ea) {
            a.D = 1;
            a.Ea = Bs(u(a.Ud, a), 0);
            a.ub = 0;
        }
    }
    function ot(a) {
        if (a.T || a.Ea || a.ub >= 3) {
            return p;
        }
        a.b.info("Going to retry GET");
        a.D++;
        a.Ea = Bs(u(a.Ud, a), pt(a, a.ub));
        a.ub++;
        return m;
    }
    q.Ud = function () {
        this.Ea = n;
        this.b.info("Creating new HttpRequest");
        this.T = new gs(this, this.b, this.j, "rpc", this.D);
        this.T.Sa = n;
        this.T.Bc = 0;
        var a = this.vd.M();
        Tk(a, "RID", "rpc");
        Tk(a, "SID", this.j);
        Tk(a, "CI", this.ec ? "0" : "1");
        Tk(a, "AID", this.mb);
        lt(this, a);
        if (!F || Hc(10)) {
            Tk(a, "TYPE", "xmlhttp");
            ms(this.T, a, m, this.fc, p);
        } else {
            Tk(a, "TYPE", "html");
            var b = this.T;
            var c = Boolean(this.fc);
            b.tb = 3;
            b.Ga = Wk(a.M());
            As(b, c);
        }
        this.b.info("New Request created");
    };
    function Ss(a, b, c) {
        a.b.info("Test Connection Finished");
        a.ec = c;
        a.Da = b.$a;
        a.b.info("connectChannel_()");
        a.ng(1, 0);
        a.bc = Ns(a, a.Cc);
        jt(a);
    }
    function Us(a, b) {
        a.b.info("Test Connection Failed");
        a.Da = b.$a;
        Rs(a, 2);
    }
    q.be = function (a, b) {
        if (this.e != 0 && (this.T == a || this.ba == a)) {
            this.Da = a.Cb;
            if (this.ba == a && this.e == 3) {
                if (this.Wa > 7) {
                    var c;
                    try {
                        c = this.k.parse(b);
                    } catch (d) {
                        c = n;
                    }
                    if (fa(c) && c.length == 3) {
                        var e = c;
                        if (e[0] == 0) {
                            this.b.info("Server claims our backchannel is missing.");
                            t: if (this.Ea) {
                                this.b.info("But we are currently starting the request.");
                            } else {
                                if (this.T) {
                                    if (this.T.Db + 3000 < this.ba.Db) {
                                        it(this);
                                        Ds(this.T);
                                        this.T = n;
                                    } else {
                                        break t;
                                    }
                                }
                                ot(this);
                                xs();
                            }
                        } else {
                            this.Dd = e[1];
                            c = this.Dd - this.mb;
                            if (c > 0) {
                                e = e[2];
                                this.b.info(e + " bytes (in " + c + " arrays) are outstanding on the BackChannel");
                                if (e < 37500 && this.ec && this.ub == 0 && !this.ab) {
                                    this.ab = Bs(u(this.nf, this), 6000);
                                }
                            }
                        }
                    } else {
                        this.b.info("Bad POST response data returned");
                        Rs(this, 11);
                    }
                } else if (b != "y2f%") {
                    this.b.info("Bad data returned - missing/invald magic cookie");
                    Rs(this, 11);
                }
            } else {
                if (this.T == a) {
                    it(this);
                }
                if (!ta(b)) {
                    c = this.k.parse(b);
                    fa(c);
                    for (e = 0; e < c.length; e++) {
                        var f = c[e];
                        this.mb = f[0];
                        f = f[1];
                        if (this.e == 2) {
                            if (f[0] == "c") {
                                this.j = f[1];
                                this.fc = f[2];
                                f = f[3];
                                if (f != n) {
                                    this.Wa = f;
                                } else {
                                    this.Wa = 6;
                                }
                                this.e = 3;
                                if (this.aa) {
                                    this.aa.Cd(this);
                                }
                                this.vd = Ts(this, this.fc, this.Cc);
                                nt(this);
                            } else if (f[0] == "stop") {
                                Rs(this, 7);
                            }
                        } else if (this.e == 3) {
                            if (f[0] == "stop") {
                                Rs(this, 7);
                            } else if (f[0] != "noop" && this.aa) {
                                this.aa.Bd(this, f);
                            }
                            this.ub = 0;
                        }
                    }
                }
            }
        }
    };
    q.nf = function () {
        if (this.ab != n) {
            this.ab = n;
            Ds(this.T);
            this.T = n;
            ot(this);
            xs();
        }
    };
    function it(a) {
        if (a.ab != n) {
            s.clearTimeout(a.ab);
            a.ab = n;
        }
    }
    q.ac = function (a) {
        this.b.info("Request complete");
        var b;
        if (this.T == a) {
            it(this);
            this.T = n;
            b = 2;
        } else if (this.ba == a) {
            this.ba = n;
            b = 1;
        } else {
            return;
        }
        this.Da = a.Cb;
        if (this.e != 0) {
            if (a.wa) {
                if (b == 1) {
                    v();
                    Qr(dt, new ft(dt));
                    jt(this);
                    this.i.length = 0;
                } else {
                    nt(this);
                }
            } else {
                var c = a.Ua;
                if (c == 3 || c == 7 || (c == 0 && this.Da > 0)) {
                    this.b.info("Not retrying due to error type");
                } else {
                    this.b.info("Maybe retrying, last error: " + hs(c, this.Da));
                    var d;
                    if ((d = b == 1)) {
                        if (this.ba || this.La) {
                            d = p;
                        } else if (this.e == 1 || this.Fb >= 2) {
                            d = p;
                        } else {
                            this.b.info("Going to retry POST");
                            this.La = Bs(u(this.Hd, this, a), pt(this, this.Fb));
                            this.Fb++;
                            d = m;
                        }
                    }
                    if (d || (b == 2 && ot(this))) {
                        return;
                    }
                    this.b.info("Exceeded max number of retries");
                }
                this.b.info("Error: HTTP request failed");
                switch (c) {
                    case 1:
                        Rs(this, 5);
                        break;
                    case 4:
                        Rs(this, 10);
                        break;
                    case 3:
                        Rs(this, 6);
                        break;
                    case 7:
                        Rs(this, 12);
                        break;
                    default:
                        Rs(this, 2);
                }
            }
        }
    };
    function pt(a, b) {
        var c = 5000 + Math.floor(Math.random() * 10000);
        if (!a.aa) {
            a.b.info("Inactive channel");
            c *= 2;
        }
        return c * b;
    }
    q.ng = function (a) {
        if (!Ta(arguments, this.e)) {
            g(Error("Unexpected channel state: " + this.e));
        }
    };
    function Rs(a, b) {
        a.b.info("Error code " + b);
        if (b == 2 || b == 9) {
            var c = n;
            if (a.aa) {
                c = n;
            }
            var d = u(a.pg, a);
            if (!c) {
                c = new Gk("//www.google.com/images/cleardot.gif");
                Wk(c);
            }
            Ks(c.toString(), 10000, d);
        } else {
            xs();
        }
        qt(a, b);
    }
    q.pg = function (a) {
        if (a) {
            this.b.info("Successfully pinged google.com");
            xs();
        } else {
            this.b.info("Failed to ping google.com");
            xs();
            qt(this, 8);
        }
    };
    function qt(a, b) {
        a.b.info("HttpChannel: error - " + b);
        a.e = 0;
        if (a.aa) {
            a.aa.Pd(a, b);
        }
        rt(a);
        ht(a);
    }
    function rt(a) {
        a.e = 0;
        a.Da = -1;
        if (a.aa) {
            if (a.i.length == 0 && a.g.length == 0) {
                a.aa.Kc(a);
            } else {
                a.b.info("Number of undelivered maps, pending: " + a.i.length + ", outgoing: " + a.g.length);
                var b = bb(a.i);
                var c = bb(a.g);
                a.i.length = 0;
                a.g.length = 0;
                a.aa.Kc(a, b, c);
            }
        }
    }
    function Ns(a, b) {
        var c = Qs(a, n, b);
        a.b.info("GetForwardChannelUri: " + c);
        return c;
    }
    function Ts(a, b, c) {
        b = Qs(a, a.dc() ? b : n, c);
        a.b.info("GetBackChannelUri: " + b);
        return b;
    }
    function Qs(a, b, c) {
        var d = c instanceof Gk ? c.M() : new Gk(c, h);
        if (d.xb != "") {
            if (b) {
                Ik(d, b + "." + d.xb);
            }
            Jk(d, d.Qb);
        } else {
            var e = window.location;
            var d = Xk(e.protocol, b ? b + "." + e.hostname : e.hostname, e.port, c);
        }
        if (a.Ob) {
            Kd(a.Ob, function (a, b) {
                Tk(d, b, a);
            });
        }
        Tk(d, "VER", a.Wa);
        lt(a, d);
        return d;
    }
    q.Fc = function (a) {
        if (a) {
            g(Error("Can't create secondary domain capable XhrIo object."));
        }
        a = new Vs();
        a.lb = p;
        return a;
    };
    function Bs(a, b) {
        if (!ja(a)) {
            g(Error("Fn must not be null and must be a function"));
        }
        return s.setTimeout(function () {
            a();
        }, b);
    }
    q.pa = function () {
        Qr(dt, new gt(dt));
    };
    function xs() {
        Qr(dt, new et(dt));
    }
    q.dc = function () {
        return !!F && !Hc(10);
    };
    function st() {}
    q = st.prototype;
    q.Cd = function () {};
    q.Bd = function () {};
    q.Pd = function () {};
    q.Kc = function () {};
    q.xe = function () {
        return {};
    };
    function tt(a, b) {
        Ur.call(this);
        if (ja(a)) {
            if (b) {
                a = u(a, b);
            }
        } else if (a && ja(a.handleEvent)) {
            a = u(a.handleEvent, a);
        } else {
            g(Error("Invalid listener argument"));
        }
        this.F = a;
        $l(this, "tick", u(this.A, this));
        this.stop();
        Wr(this, 5000 + Math.random() * 20000);
    }
    x(tt, Ur);
    tt.prototype.A = function () {
        if (this.b > 500) {
            var a = this.b;
            if (a * 2 < 240000) {
                a *= 2;
            }
            Wr(this, a);
        }
        this.F();
    };
    function ut(a, b) {
        this.action = a;
        this.params = b || n;
    }
    function vt(a, b) {
        this.k = a;
        this.j = b;
        this.g = new Nb();
        this.e = new tt(this.mf, this);
        this.b = n;
    }
    x(vt, st);
    q = vt.prototype;
    q.cc = "";
    q.gc = p;
    q.Mc = p;
    q.Z = function (a, b, c) {
        this.g.Z(a, b, c);
    };
    q.Ja = function (a, b, c) {
        this.g.Ja(a, b, c);
    };
    q.K = function (a, b) {
        this.g.K.apply(this.g, arguments);
    };
    q.connect = function (a, b, c) {
        if (!this.b || this.b.e != 2) {
            this.cc = "";
            this.e.stop();
            this.i = a || n;
            this.gc = !!b;
            a = this.k + "/test";
            b = this.k + "/bind";
            var d = new bt("1", c ? c.firstTestResults : n, c ? c.secondTestResults : n);
            var e = this.b;
            if (e) {
                e.aa = n;
            }
            d.aa = this;
            this.b = d;
            if (e) {
                this.b.connect(a, b, this.j, e.j, e.mb);
            } else if (c) {
                this.b.connect(a, b, this.j, c.sessionId, c.arrayId);
            } else {
                this.b.connect(a, b, this.j);
            }
        }
    };
    function wt(a) {
        a.Mc = m;
        a.e.stop();
        if (a.b && a.b.e != 0) {
            var b = a.b;
            b.b.info("disconnect()");
            ht(b);
            if (b.e == 3) {
                var c = b.Eb++;
                var d = b.bc.M();
                Tk(d, "SID", b.j);
                Tk(d, "RID", c);
                Tk(d, "TYPE", "terminate");
                lt(b, d);
                c = new gs(b, b.b, b.j, c, h);
                c.tb = 2;
                c.Ga = Wk(d.M());
                new Image().src = c.Ga;
                c.Db = v();
                ns(c);
            }
            rt(b);
        }
        a.Mc = p;
    }
    q.sendMessage = function (a, b) {
        if (this.b && this.b.e != 0 && (this.b.e == 2 || this.b.e == 3 || !!this.e.g)) {
            var c = {
                _sc: a
            };
            if (b) {
                tb(c, b);
            }
            Vd(c);
            var d = this.b;
            if (d.e == 0) {
                g(Error("Invalid operation: sending map when state is closed"));
            }
            if (d.g.length == 1000) {
                Vd(c);
            }
            d.g.push(new ct(d.xf++, c));
            if (d.e == 2 || d.e == 3) {
                jt(d);
            }
        }
    };
    q.Cd = function () {
        var a = this.e;
        a.stop();
        Wr(a, 5000 + Math.random() * 20000);
        this.i = n;
        this.gc = p;
        this.K("onStateOpened");
    };
    q.Pd = function (a, b) {
        var c = b == 2 && this.b.Da == 401;
        if (b != 4 && !c) {
            if (b == 6) {
                c = this.e;
                c.stop();
                Wr(c, 500);
            }
            this.e.start();
        }
        this.K("onError", b);
    };
    q.Kc = function () {
        this.K("onStateClosed");
    };
    q.xe = function () {
        var a = {
            v: 2
        };
        if (this.cc) {
            a.gsessionid = this.cc;
        }
        if (this.Mc || this.gc) {
            a.ui = "true";
        }
        if (this.i) {
            tb(a, this.i);
        }
        return a;
    };
    q.Bd = function (a, b) {
        if (b[0] == "S") {
            this.cc = b[1];
        } else {
            this.g.K("onMessage", new ut(b[0], b[1]));
        }
    };
    q.mf = function () {
        this.e.stop();
        var a = this.b;
        var b = 0;
        if (a.T) {
            b++;
        }
        if (a.ba) {
            b++;
        }
        if (b != 0) {
            this.e.start();
        } else {
            this.connect(this.i, this.gc);
        }
    };
    function xt(a) {
        this.ca = [];
        this.index = -1;
        zt(this);
        if (a) {
            this.screen = new cr(a.screen);
            this.ca = a.videoIds;
            this.index = a.index;
            this.b = a.playerState;
            this.volume = a.volume;
            this.e = a.trackData;
            this.i = a.playerTime;
            this.g = a.playerTimeAt;
        }
    }
    function zt(a) {
        a.volume = -1;
        a.e = {};
        a.b = -1;
        a.i = 0;
        a.g = v();
    }
    function At(a) {
        return a.ca[a.index];
    }
    function Bt(a, b) {
        var c = a.index;
        a.index = Ma(a.ca, b);
        if (c != a.index) {
            zt(a);
        }
    }
    function Ct(a, b, c) {
        c = c || At(a);
        if (hb(a.ca, b) && c == At(a)) {
            return p;
        }
        a.ca = bb(b);
        Bt(a, c);
        return m;
    }
    xt.prototype.add = function (a, b) {
        if (a && !Ta(this.ca, a)) {
            if (!b || (this.index > -1 && this.index >= this.ca.length - 1)) {
                this.ca.push(a);
            } else {
                this.ca.splice(this.index + 1, 0, a);
            }
            return m;
        } else {
            return p;
        }
    };
    xt.prototype.remove = function (a) {
        var b = At(this);
        if (Ya(this.ca, a)) {
            this.index = Ma(this.ca, b);
            return m;
        } else {
            return p;
        }
    };
    function Dt(a) {
        var b = {};
        b.screen = dr(a.screen);
        b.videoIds = a.ca;
        b.index = a.index;
        b.playerState = a.b;
        b.volume = a.volume;
        b.trackData = a.e;
        b.playerTime = a.i;
        b.playerTimeAt = a.g;
        return b;
    }
    function Et() {
        Dr.call(this);
        this.O = nr(yr());
        this.e = [];
        this.b = [];
        var a = nr(zr());
        Ft(this, a);
        Gt(this, jr(Jr));
        if (Ua(this.b)) {
            a = jr(Br());
            Gt(this, a);
        }
        Ht(this);
        this.Od();
        this.lc();
        var b = Fr();
        if (!b) {
            var c = v() + 60000;
            var d = Xb(function () {
                if ((b = Fr()) || v() > c) {
                    window.clearInterval(d);
                }
            }, 1000);
        }
    }
    x(Et, Dr);
    var It = [2000, 2000, 1000, 1000, 1000, 2000, 2000, 5000, 10000, 15000, 20000];
    q = Et.prototype;
    q.cd = NaN;
    function Jt(a) {
        var b = navigator.userAgent;
        if (b.search("MSIE") >= 0 && ((b = b.match(/MSIE ([\d.]+)/)[1]), Ha(b, "10.0") < 0)) {
            return a;
        }
        b = fe(document.location.href);
        return de("https", n, b[3], n, a);
    }
    function Ht(a) {
        a.Z("appScreenChange", a.eh, a);
        D(
            "yt-remote-dial-device-list-update",
            function (a) {
                Gt(this, a);
                if (!Ua(a)) {
                    this.lc();
                }
            },
            a
        );
        D("yt-remote-dial-device-status-update", a.fh, a);
    }
    q.Od = function () {
        Kt(this);
        C(u(this.Od, this), 86400000);
    };
    q.lc = function () {
        Yb(this.cd);
        this.cd = NaN;
        var a = p;
        if (!Ua(this.O)) {
            Lt(this);
            a = m;
        }
        var b = jr(Jr);
        if (!Ua(b)) {
            Gt(this, b);
            a = m;
        }
        if (a) {
            this.cd = C(u(this.lc, this), 10000);
        }
    };
    q.eh = function () {
        var a = Na(
            this.O,
            function (a) {
                return !!qr(this.e, a);
            },
            this
        );
        Ft(this, a);
        Gt(this, jr(Jr));
        if (!Ua(this.O) || !Ua(this.b)) {
            this.lc();
        }
    };
    function Mt(a, b) {
        return Na(
            b,
            function (a) {
                if (a.ta) {
                    a = Nt(this, a.ta);
                    return !!a && a.status != "STOPPED";
                } else {
                    return m;
                }
            },
            a
        );
    }
    function Gt(a, b) {
        y(
            b,
            function (a) {
                var b = rr(this.O, a.id);
                if (b) {
                    a.name = b.name;
                }
            },
            a
        );
        Ar(ir(b));
        var c = !hb(a.b, b, kr);
        a.b = b;
        Ft(a, a.e);
        if (c) {
            a.K("onlineReceiverChange");
        }
    }
    q.fh = function (a) {
        var b = lr(this.b, a.id);
        if (b) {
            b.status = a.status;
        }
        Ft(this, this.e);
    };
    function Ft(a, b, c) {
        b = Mt(a, b);
        var d = !hb(a.e, b, pr);
        if (d || c) {
            c = mr(b);
            $e("yt-remote-online-screens", c, 60);
        }
        if (d) {
            a.e = b;
            a.K("onlineReceiverChange");
        }
    }
    function Ot(a) {
        var b = [];
        var c = {};
        y(a.O, function (a) {
            c[a.za] = a;
            b.push(a.za);
        });
        a = {
            method: "POST",
            G: {
                lounge_token: b.join(",")
            },
            Q: a,
            B: function (a, b) {
                var f = [];
                y(b.screens || [], function (a) {
                    if (a.status == "online") {
                        f.push(c[a.loungeToken]);
                    }
                });
                Ft(this, f, m);
            }
        };
        Q(Jt("/api/lounge/pairing/get_screen_availability"), a);
    }
    function Kt(a) {
        var b = Oa(a.O, function (a) {
            return a.Ba;
        });
        if (!Ua(b)) {
            Q(Jt("/api/lounge/pairing/get_lounge_token_batch"), {
                G: {
                    screen_ids: b.join(",")
                },
                method: "POST",
                Q: a,
                B: function (a, b) {
                    y(
                        b.screens || [],
                        function (a) {
                            var b = Ra(this.O, function (b) {
                                return b.Ba == a.screenId;
                            });
                            if (b) {
                                b.za = a.loungeToken;
                            }
                        },
                        this
                    );
                    this.O = Na(this.O, function (a) {
                        return !!a.za;
                    });
                    Pt(this);
                    Ot(this);
                }
            });
        }
    }
    function Lt(a) {
        var b = a.O;
        var c = nr(yr());
        a.O = c.length > 0 ? c : a.O;
        if (!hb(a.O, b, pr)) {
            a.K("appScreenChange");
        }
        if (!Ua(a.O)) {
            if (
                Ra(a.O, function (a) {
                    return !a.za;
                })
            ) {
                Kt(a);
            } else {
                Ot(a);
            }
        }
    }
    function Pt(a) {
        if (a.O.length > 5) {
            a.O = a.O.slice(a.O.length - 5);
        }
        var b = nr(yr());
        if (!hb(a.O, b, pr)) {
            b = mr(a.O);
            $e("yt-remote-app-screens", b, 31536000);
            a.K("appScreenChange");
        }
    }
    function Qt(a, b) {
        var c = Sa(a.O, function (a) {
            return or(b, a);
        });
        if (c < 0) {
            a.O.push(b);
            a.e.push(b);
        } else {
            a.O[c] = b;
        }
        Pt(a);
    }
    q.Td = function (a, b, c) {
        if (!(b >= It.length)) {
            Q(Jt("/api/lounge/pairing/get_screen"), {
                method: "POST",
                G: {
                    pairing_code: c
                },
                Q: this,
                B: function (b, c) {
                    var f = new cr(c.screen);
                    f.name = a.name;
                    f.ta = a.id;
                    Qt(this, f);
                },
                onError: function () {
                    C(u(this.Td, this, a, b + 1, c), It[b]);
                }
            });
        }
    };
    function Rt(a, b, c) {
        var d = lr(a.b, b);
        if (d) {
            var e = fr();
            var f = Nr(b);
            var k = Gr();
            if (f && k) {
                if (b in Lr) {
                    k.stopActivity(Lr[b], ba);
                    delete Lr[b];
                }
                b = new cast.Receiver(f.id, f.name);
                b = new cast.LaunchRequest("YouTube", b);
                b.parameters = "pairingCode=" + e;
                b.description = new cast.LaunchDescription();
                b.description.text = document.title;
                if (c) {
                    b.parameters += "&v=" + c;
                    b.description.url = "http://i.ytimg.com/vi/" + c + "/default.jpg";
                }
                k.launch(b, qa(Kr, f));
            }
            C(u(a.Td, a, d, 0, e), It[0]);
        }
    }
    function Nt(a, b) {
        var c = lr(a.b, b);
        if (!c) {
            var d = rr(a.O, b);
            if (d) {
                c = lr(a.b, d.ta);
            }
        }
        return c;
    }
    function St() {
        Dr.call(this);
        cf();
        this.i = new Et();
        var a = bf("yt-remote-device-id");
        if (!a) {
            a = fr();
            $e("yt-remote-device-id", a, 31536000);
        }
        this.e = new vt("/api/lounge/bc", {
            device: "REMOTE_CONTROL",
            id: a,
            name: "Desktop",
            app: "youtube-desktop"
        });
        this.b = n;
        this.k = [];
        this.e.Z("onStateOpened", this.sf, this);
        this.e.Z("onStateClosed", this.Fd, this);
        this.e.Z("onError", this.qf, this);
        this.e.Z("onMessage", this.rf, this);
        this.i.Z("appScreenChange", this.pf, this);
    }
    x(St, Dr);
    q = St.prototype;
    q.oc = NaN;
    q.Zc = NaN;
    function Tt() {
        var a = bf(tr("yt-remote-session-screen"));
        if (a) {
            return new cr(a);
        } else {
            return n;
        }
    }
    function Ut(a, b) {
        if (b == "playerChange" && isNaN(NaN)) {
            a.K("playerChange");
        }
        if (b == "playlistChange" && isNaN(NaN)) {
            a.K("playlistChange");
        }
    }
    function Vt(a, b) {
        a.g = b;
        a.e.j.loungeIdToken = b ? b.za : "";
    }
    q.connect = function (a) {
        var b = rr(this.i.e, a.key);
        if (b) {
            Wt(this, b);
        } else if ((a = Nt(this.i, a.key))) {
            Xt(this, a);
        } else {
            C(
                u(function () {
                    this.K("connectionError");
                }, this),
                0
            );
        }
    };
    function Yt(a) {
        var b = {};
        if (a.j) {
            var b = a.j.b();
            var c = b[a.j.e()];
            var b = {
                method: "setPlaylist",
                params: Vd({
                    videoIds: b.join(","),
                    videoId: c,
                    videoSources: a.j.i().join(","),
                    currentTime: a.j.g()
                })
            };
        }
        return b;
    }
    function Wt(a, b) {
        var c = Tt();
        if (c && !or(b, c)) {
            Zt(a);
        } else {
            $t(a);
        }
        a.b = n;
        Vt(a, b);
        a.e.connect(Yt(a), m, bf(tr("yt-remote-session-browser-channel")));
        au(a);
    }
    function Xt(a, b) {
        bu(a);
        cu(a);
        if (a.j) {
            var c = a.j.b()[a.j.e()];
            Rt(a.i, b.id, c);
        } else {
            Rt(a.i, b.id);
        }
        a.F = b;
        du(a);
    }
    q.le = function () {
        var a = rr(this.i.e, this.F.id);
        if (a) {
            bu(this);
            Wt(this, a);
        }
    };
    function Zt(a) {
        cu(a);
        vr();
        wt(a.e);
    }
    function cu(a) {
        if (
            !Ra(a.k, function (a) {
                return a.type == "REMOTE_CONTROL";
            })
        ) {
            if (a.F) {
                Or(a.F.id);
                a.F = n;
            } else if (a.g && a.g.ta) {
                Or(a.g.ta);
            }
        }
    }
    function $t(a) {
        if (a.g) {
            ur(dr(a.g));
        }
        wt(a.e);
    }
    function eu(a) {
        return !!a.g && isNaN(a.oc);
    }
    function au(a) {
        a.oc = C(
            u(function () {
                this.b = n;
                fu(this);
                this.K("connectionError");
            }, a),
            10000
        );
    }
    function fu(a) {
        Yb(a.oc);
        a.oc = NaN;
    }
    function du(a) {
        a.Zc = C(
            u(function () {
                bu(this);
                this.K("connectionError");
            }, a),
            20000
        );
        a.i.Z("onlineReceiverChange", a.le, a);
    }
    function bu(a) {
        Yb(a.Zc);
        a.Zc = NaN;
        a.i.Ja("onlineReceiverChange", a.le, a);
    }
    q.sf = function () {
        ur(dr(this.g));
        if (!eu(this) && this.b) {
            fu(this);
            this.K("connectionChange", m);
            this.e.sendMessage("getNowPlaying");
        }
    };
    q.Fd = function () {
        var a = {
            firstTestResults: [""],
            secondTestResults: !this.e.b.ec,
            sessionId: this.e.b.j,
            arrayId: this.e.b.mb
        };
        $e(tr("yt-remote-session-browser-channel"), a, 30);
        a = eu(this);
        Vt(this, n);
        if (a) {
            this.K("connectionChange", p);
            if (this.b) {
                wr(Dt(this.b));
            }
        }
    };
    q.qf = function () {
        this.Fd();
        fu(this);
        this.K("connectionError");
    };
    function gu(a, b) {
        switch (b.action) {
            case "loungeStatus":
                var c = Td(b.params.devices);
                a.k = Oa(c, function (a) {
                    return new Er(a);
                });
                break;
            case "loungeScreenDisconnected":
                $a(a.k, function (a) {
                    return a.type == "LOUNGE_SCREEN";
                });
                break;
            case "remoteConnected":
                var d = new Er(Td(b.params.device));
                if (
                    !Ra(a.k, function (a) {
                        if (!d) {
                            return p;
                        } else {
                            return a.id == d.id;
                        }
                    })
                ) {
                    Wa(a.k, d);
                }
                break;
            case "remoteDisconnected":
                d = new Er(Td(b.params.device));
                $a(a.k, function (a) {
                    if (!d) {
                        return p;
                    } else {
                        return a.id == d.id;
                    }
                });
        }
    }
    function hu(a, b) {
        var c = p;
        if (b.action == "loungeStatus") {
            c = !!Ra(a.k, function (a) {
                return a.type == "LOUNGE_SCREEN";
            });
        } else if (b.action == "loungeScreenConnected") {
            c = m;
        } else if (b.action == "loungeScreenDisconnected") {
            c = p;
        } else {
            return;
        }
        if (c != eu(a)) {
            if (c) {
                fu(a);
                a.b = new xt();
                a.b.screen = a.g;
                a.K("connectionChange", m);
                a.e.sendMessage("getNowPlaying");
            } else {
                Zt(a);
            }
        }
    }
    q.rf = function (a) {
        gu(this, a);
        hu(this, a);
        if (eu(this)) {
            var b = p;
            var c = p;
            var d;
            var e;
            var f;
            var k;
            var l;
            if (a.params) {
                d = a.params.videoId || a.params.video_id;
                e = a.params.videoIds || a.params.video_ids;
                f = a.params.state;
                k = a.params.currentTime || a.params.current_time;
                l = a.params.volume;
            }
            if (a.action == "onSubtitlesTrackChanged") {
                if (d == At(this.b)) {
                    delete a.params.videoId;
                    if (qb(a.params)) {
                        this.b.e = n;
                    } else {
                        this.b.e = a.params;
                    }
                    Ut(this, "playerChange");
                }
            } else if (At(this.b) || a.action != '"onStateChange"') {
                if ((a.action == "playlistModified" || a.action == "nowPlayingPlaylist") && !e) {
                    Ct(this.b, []);
                    b = m;
                } else {
                    if (!d && (a.action == "nowPlaying" || a.action == "nowPlayingPlaylist")) {
                        Bt(this.b, "");
                        b = m;
                    } else if (d) {
                        if (d != At(this.b)) {
                            b = m;
                        }
                    } else {
                        d = At(this.b);
                    }
                    if (e) {
                        e = e.split(",");
                        if (Ct(this.b, e, d)) {
                            b = m;
                        }
                    }
                }
                if (this.b.add(d)) {
                    this.e.sendMessage("getPlaylist");
                }
                if (d) {
                    Bt(this.b, d);
                }
                if (b) {
                    Ut(this, "playlistChange");
                }
                if (f) {
                    a = parseInt(f, 10);
                    a = isNaN(a) ? -1 : a;
                    c = c || a != this.b.b;
                    this.b.b = a;
                }
                if (k) {
                    a = parseInt(k, 10);
                    c = this.b;
                    c.i = isNaN(a) ? 0 : a;
                    c.g = v();
                    c = m;
                }
                if (l) {
                    a = parseInt(l, 10);
                    if (!isNaN(a)) {
                        c = c || this.b.volume != a;
                        this.b.volume = a;
                    }
                }
                if (c) {
                    Ut(this, "playerChange");
                }
            }
        }
    };
    q.pf = function () {
        var a = nr(yr());
        var b = Tt();
        if (b) {
            if ((a = qr(a, b))) {
                if (!pr(a, b)) {
                    ur(dr(a));
                }
            } else {
                vr();
            }
        }
        b = Tt();
        if ((a = (a = bf(tr("yt-remote-session-player-context"))) ? new xt(a) : n)) {
            if (or(a.screen, b)) {
                if (!pr(a.screen, b)) {
                    a.screen = b;
                    wr(Dt(a));
                }
            } else {
                xr();
            }
        }
        b = nr(yr());
        if (this.g) {
            if ((b = qr(b, this.g))) {
                if (!pr(b, this.g)) {
                    Vt(this, b);
                    if (this.b) {
                        this.b.screen = b;
                        wr(Dt(this.b));
                    }
                }
            } else {
                Zt(this);
                this.b = n;
                xr();
            }
        }
    };
    function iu() {
        St.call(this);
        T(window, "unload", u(this.L, this));
        T(window, "beforeunload", u(this.L, this));
    }
    x(iu, St);
    ca(iu);
    iu.prototype.L = function () {
        $t(this);
    };
    var ju = {};
    function ku(a, b, c) {
        a = K(a);
        if (!a) {
            return n;
        }
        b = yq(b);
        var d = "player" + la(a);
        var e = ju[d];
        if (e) {
            if (K(e.g) && K(e.g).loadVideoByPlayerVars) {
                lu(e, b);
            } else {
                e.kd();
                e = n;
            }
        }
        if (!e) {
            e = new mu(a, d, b, c);
            ju[d] = e;
            C(function () {
                e.Zb();
                E("player-added", e.e);
            }, 0);
        }
        return e.e;
    }
    function nu(a, b, c) {
        return ku(a, b, {
            force: c
        });
    }
    function ou(a) {
        if ((a = K(a))) {
            a = "player" + la(a);
            var b = ju[a];
            if (b) {
                b.dispose();
            }
            ju[a] = n;
        }
    }
    // backtube: every method the 2009 to 2011 Flash players offer to the page. Older ones lack some.
    var backtube$legacyFlashApi = (
        "addCueRange addEventListener clearVideo cuePlaylist cueVideoByFlashvars cueVideoById " +
        "cueVideoByUrl destroy getAvailableQualityLevels getClickToPlayButton getCurrentTime " +
        "getDebugText getDuration getPlaybackQuality getPlayerState getPlaylist getPlaylistIndex " +
        "getVideoBytesLoaded getVideoBytesTotal getVideoEmbedCode getVideoStartBytes getVideoUrl " +
        "getVolume hideNextButton hideVideoInfo isMuted loadPlaylist loadVideoByFlashvars " +
        "loadVideoById loadVideoByUrl mute nextVideo onPrerollReady pauseVideo playVideo playVideoAt " +
        "previousVideo removeCueRange seekTo setLoop setPlaybackQuality setShuffle setSize setVolume " +
        "showNextButton showVideoInfo startAutoHideControls stopAutoHideControls stopVideo unMute"
    ).split(" ");
    function pu(a) {
        a = ju[a];
        if (!a.F) {
            a.F = m;
            var b = K(a.g);
            // backtube: the 2009 to 2011 Flash players have no getApiInterface().
            for (var c = b.getApiInterface ? b.getApiInterface() : backtube$legacyFlashApi, d = 0; d < c.length; d++) {
                var e = c[d];
                if (!b[e]) {
                    continue; // backtube: not in this player
                }
                if (e == "addEventListener") {
                    a.L = u(b[e], b);
                } else if (e == "destroy") {
                    a.ma = u(b[e], b);
                } else if (e == "removeEventListener") {
                    a.ua = u(b[e], b);
                } else {
                    a.e[e] = u(b[e], b);
                }
            }
            for (var f in a.j) {
                a.L(f, a.j[f]);
            }
            a.Wb("onTabOrderChange", u(a.Cf, a));
            a.Wb("onNavigate", u(a.Ef, a));
            if (a.i == "flash") {
                a.Wb("onRemoteReceiverSelected", u(a.Df, a));
            }
            iu.getInstance().i.Z("onlineReceiverChange", a.ld, a);
            if (a.ea) {
                a.ea(a.e);
            }
            a.V.K("onReady", a.e);
        }
        E("player-ready", a.e);
    }
    function mu(a, b, c, d) {
        this.va = this.k = a;
        this.lb = b;
        this.e = {
            addEventListener: u(this.Wb, this),
            removeEventListener: u(this.Ye, this),
            destroy: u(this.kd, this),
            getPlayerType: u(this.We, this),
            writePlayer: u(this.Zb, this),
            isReady: u(this.Xe, this)
        };
        this.ma = this.ua = this.L = n;
        this.V = new Nb();
        Lb(this, qa(Mb, this.V));
        this.j = {};
        this.F = this.$ = p;
        this.ea = this.Xb = this.g = this.A = this.b = n;
        this.i = "flash";
        this.Ca = {};
        this.Ac = ["onReady"];
        qu(this, c, d);
        if ((a = this.b.attrs.width)) {
            this.k.style.width = If(Number(a) || a, m);
        }
        if ((a = this.b.attrs.height)) {
            Jf(this.k, Number(a) || a);
        }
        vf(this.k, "overflow", "hidden");
    }
    x(mu, Kb);
    function qu(a, b, c) {
        a.b = b.M();
        a.g = a.b.attrs.id;
        if (a.k.id == a.g) {
            a.g = a.g + "-player";
            a.b.attrs.id = a.g;
        }
        a.Xb = a.b.args.el;
        a.A = c || n;
        if (!(b = a.b.args.eurl)) {
            b = document.location.toString();
            b =
                b.indexOf("/embed/") != -1
                    ? (document.referrer && document.referrer.substring(0, 128)) || "unknown"
                    : b;
        }
        a.b.args.eurl = b;
        a.b.args.enablejsapi = "1";
        a.b.args.playerapiid = a.lb;
        if (!br() || (!t("yt.player.Application") && !a.b.assets.js)) {
            a.b.args.html5_unavailable = "1";
            a.b.disable.html5 = m;
        }
        a.b.fallback = u(a.Kd, a);
        if (!a.ea) {
            a.ea = ru(a, a.b.args.jsapicallback || "onYouTubePlayerReady");
        }
        a.b.args.jsapicallback = "ytPlayerOnYouTubePlayerReady";
    }
    function lu(a, b) {
        qu(a, b);
        if (b.args.autoplay != "0") {
            a.e.loadVideoByPlayerVars(a.b.args);
        } else {
            a.e.cueVideoByPlayerVars(a.b.args);
        }
    }
    q = mu.prototype;
    q.Df = function (a) {
        var b = Cr();
        if (gr(b, a) && this.i != "html5") {
            iu.getInstance();
            $e("yt-remote-delayed-connect-key", a);
            this.Zb("html5");
        }
    };
    q.Kd = function (a) {
        a = yq(a || this.b);
        var b = m;
        if (this.i == "flash") {
            a.disable.flash = m;
            if (this.$) {
                b = p;
            }
        } else if (this.i == "html5") {
            if (a.disable.flash) {
                b = p;
            } else {
                a.args.autoplay = 1;
                a.args.html5_unavailable = "1";
                a.disable.html5 = m;
            }
        }
        if (b) {
            qu(this, a);
            this.Zb();
        }
    };
    q.Zb = function (a) {
        if (!this.D) {
            if (!a) {
                a = !!this.b.disable.html5;
                var b = !!this.b.disable.flash;
                a = (this.b.html5 || b) && !a ? "html5" : b ? "unsupported" : "flash";
            }
            (a == "flash" ? this.mg : a == "html5" ? this.Md : this.lg).call(this);
        }
    };
    q.Md = function () {
        this.i = "html5";
        var a = this.b.M();
        var b = t("yt.player.Application");
        if (b) {
            if (this.A) {
                this.Qc();
                this.A = n;
            } else {
                this.$ = p;
                kd(this.va);
                this.$ = m;
                this.F = p;
                new b(this.va, a);
            }
        } else {
            Hb(this.b.assets.js, u(this.Md, this));
        }
    };
    q.mg = function () {
        this.i = "flash";
        var a = this.b.M();
        a.attrs.width = a.attrs.width || "100%";
        a.attrs.height = a.attrs.height || "100%";
        if (this.A) {
            Mq(a, !!this.A.force, u(this.Qc, this));
            this.A = n;
        } else {
            this.F = p;
            Jq(this.va, a);
        }
    };
    q.Qc = function () {
        var a = K(this.g);
        if (!a || !(a.getApiInterface || a.getPlayerState)) { // backtube: the older players have only the latter
            C(u(this.Qc, this), 50);
        } else if (a.hasFallbackHappened && a.hasFallbackHappened()) {
            this.Kd();
        } else {
            pu(this.lb);
        }
    };
    q.Xe = function () {
        return this.F;
    };
    q.ld = function () {
        if (this.e.updateRemoteReceivers) {
            this.e.updateRemoteReceivers(Cr());
        }
    };
    q.Wb = function (a, b) {
        var c = ru(this, b);
        if (c) {
            if (!Ta(this.Ac, a) && !this.j[a]) {
                var d = su(this, a);
                if (this.L) {
                    this.L(a, d);
                }
            }
            this.V.Z(a, c);
        }
    };
    q.Ye = function (a, b) {
        var c = ru(this, b);
        if (c) {
            this.V.Ja(a, c);
        }
    };
    function ru(a, b) {
        var c = b;
        if (typeof b == "string") {
            if (a.Ca[b]) {
                return a.Ca[b];
            }
            c = function () {
                var a = t(b);
                if (a) {
                    a.apply(s, arguments);
                }
            };
            a.Ca[b] = c;
        }
        if (!c) {
            return n;
        } else {
            return c;
        }
    }
    function su(a, b) {
        var c = "ytPlayer" + b + a.lb;
        a.j[b] = c;
        s[c] = function (c) {
            C(function () {
                if (!a.D) {
                    a.V.K(b, c);
                }
            }, 0);
        };
        return c;
    }
    q.Cf = function (a) {
        a = a ? rd : qd;
        for (var b = a(document.activeElement); b && (b.nodeType != 1 || !(b.focus(), b == document.activeElement));) {
            b = a(b);
        }
    };
    q.Ef = function (a) {
        var b = z("EVENT_ID");
        if (b) {
            Di(a.url, {
                ei: b,
                feature: a.feature
            });
        }
    };
    q.lg = function () {
        var a = $b("PLAYER_FALLBACK_OVERRIDE");
        if (!a) {
            var a = $b(
                "PLAYER_FALLBACK",
                h,
                'The Adobe Flash Player or an HTML5 supported browser is required for video playback. <br> <a href="http://get.adobe.com/flashplayer/">Get the latest Flash Player</a> <br> <a href="/html5">Learn more about upgrading to an HTML5 browser</a>'
            );
            var b = navigator.userAgent.match(/Version\/(\d).*Safari/);
            if (b && parseInt(b[1], 10) >= 5) {
                a = $b(
                    "QUICKTIME_FALLBACK",
                    h,
                    'The Adobe Flash Player or QuickTime is required for video playback. <br> <a href="http://get.adobe.com/flashplayer/">Get the latest Flash Player</a> <br> <a href="http://www.apple.com/quicktime/download/">Get the latest version of QuickTime</a>'
                );
            }
        }
        this.k.innerHTML = '<div class="ytp-fallback"><div class="ytp-fallback-content">' + a + "</div></div>";
        if (this.Xb == "embedded") {
            a = this.k.getElementsByTagName("a");
            for (b = 0; b < a.length; b++) {
                a[b].setAttribute("target", "_blank");
            }
        }
    };
    q.We = function () {
        return this.i;
    };
    q.kd = function () {
        tu(this.k);
    };
    q.S = function () {
        this.Ca = n;
        for (var a in this.j) {
            if (this.ua) {
                this.ua(a, this.j[a]);
            }
            delete s[this.j[a]];
        }
        this.ua = this.L = n;
        if (this.ma) {
            this.ma();
            this.ma = n;
        }
        this.e = n;
        this.b = this.b.fallback = n;
        this.$ = p;
        kd(this.va);
        iu.getInstance().i.Ja("onlineReceiverChange", this.ld, this);
        mu.P.S.call(this);
    };
    var uu = t("yt.player.embed") || ku;
    w("yt.player.embed", uu);
    var vu = t("yt.player.update") || nu;
    w("yt.player.update", vu);
    var tu = t("yt.player.destroy") || ou;
    w("yt.player.destroy", tu);
    if (!t("ytPlayerOnYouTubePlayerReady")) {
        w("ytPlayerOnYouTubePlayerReady", pu);
    }
    var wu;
    var xu;
    function yu() {
        if (!wu) {
            var a = t("ytplayer.config");
            if (a) {
                var b = (a = yq(a));
                var c = p;
                b.args.jsapicallback = zu;
                var d;
                var e = te(window.location.hash);
                if ((d = e.t || e.at)) {
                    Au.t = e.t;
                    Au.at = e.at;
                    e = window.location.hash.replace(/\bat=[^&]*&?/, "");
                    window.location.hash = e && e != "#" ? e : "#!";
                    d = mk(d);
                } else {
                    d = 0;
                }
                if (d) {
                    b.args.start = d;
                    b.args.resume = 1;
                    c = m;
                }
                // backtube: create the player. yt.player.update() expects it to be in the page already.
                a = uu("player-api", a);
                Ub({
                    PLAYER_REFERENCE: a
                });
                wu = a;
                a.addEventListener("onStateChange", Bu);
                a.addEventListener("onVolumeChange", Cu);
                a.addEventListener("RATE_SENTIMENT", Du);
                a.addEventListener("SHARE_CLICKED", Eu);
                a.addEventListener("SIZE_CLICKED", Fu);
                a.addEventListener("onError", Gu);
                a.addEventListener("WATCH_LATER", Hu);
                a.addEventListener("onAdStart", Iu);
                Fr();
                T(window, "message", Ju);
                Ku();
                Lu = Xb(Ku, 1000);
                Mu.push(D("player-shortcut-rewind", Nu));
                Mu.push(D("player-shortcut-fast-forward", Ou));
                Mu.push(D("player-shortcut-play-pause", Pu));
            }
        }
    }
    function Qu(a, b) {
        var c = Ru();
        if (c) {
            var d = Bi(c, "").split(",");
            var d = Na(d, function (b) {
                return b.indexOf(a) != 0 && !!b.length;
            });
            if (d.length >= 4) {
                d.shift();
            }
            d.push(a + ":" + b);
            Ai(c, d.join(","), 1814400);
        }
    }
    function Su(a) {
        var b = Ru();
        if (b) {
            var c = Bi(b, "").split(",");
            var c = Na(c, function (b) {
                return b.indexOf(a) != 0;
            });
            if (c.length == 0) {
                Ci(b);
            } else {
                Ai(b, c.join(","), 1814400);
            }
        }
    }
    function Tu(a) {
        var b = pk();
        if (b) {
            if (a) {
                Ub("RESUME_COOKIE_NAME", a);
            }
            a = z("VIDEO_ID");
            var c = b.getDuration();
            var b = Math.floor(b.getCurrentTime());
            if (c == 0 || b <= 120 || b + 120 >= c) {
                Su(a);
            } else {
                Qu(a, Math.floor(b));
            }
        }
    }
    function Uu() {
        Tu();
        if (z("IS_RESUMABLE_PLAYBACK")) {
            var a = wu;
            if (a) {
                var b = z("VIDEO_ID");
                var c = a.getDuration();
                var a = Math.floor(a.getCurrentTime());
                if (c != 0 && !(a <= 20)) {
                    gf(
                        "/save_resume_204?" +
                            ue({
                                v: b,
                                t: a.toString()
                            })
                    );
                }
            }
        }
    }
    function Ju(a) {
        if (a.data.source == "CastApi" && a.data.event == "Hello") {
            Fr();
        }
    }
    function zu() {
        Vu = m;
        if (Ru()) {
            T(window, "beforeunload", Uu);
        }
        xu = new zq();
        if (!Ua(zr()) || !Ua(Br())) {
            wu.updateRemoteReceivers(Cr());
        }
    }
    function Bu(a) {
        E("player-state-change", a);
    }
    function Gu(a) {
        E("player-error", a);
    }
    function Cu(a) {
        var b = xu;
        if (b.b) {
            var c = {};
            c.volume = isNaN(a.volume) ? Aq(b).volume : Math.min(Math.max(a.volume, 0), 100);
            c.nonNormalized = a.nonNormalized;
            c.muted = a.muted == h ? Aq(b).muted : a.muted;
            try {
                b.b.set("yt-player-volume", c);
            } catch (d) {}
        }
    }
    function Fu(a) {
        Ai("wide", a ? "1" : "0");
        E("player-resize", a);
    }
    function Du(a) {
        E("player-sentiment", a);
    }
    function Eu() {
        E("player-share");
    }
    function Hu() {
        E("player-watchlater");
    }
    function Iu(a) {
        E("player-ad-start", a);
    }
    function Pu() {
        var a = wu;
        if (a) {
            if (a.getPlayerState() == 2) {
                a.playVideo();
            } else {
                a.pauseVideo();
            }
        }
    }
    function Ou() {
        var a = wu;
        if (a) {
            var b = a.getCurrentTime();
            a.seekTo(b + 10);
        }
    }
    function Nu() {
        var a = wu;
        if (a) {
            var b = a.getCurrentTime();
            a.seekTo(b - 10);
        }
    }
    function Wu(a, b) {
        var c = wu;
        if (c) {
            var d = b != n ? b : m;
            c.seekTo(a, m);
            if (d) {
                window.scroll(0, 0);
            }
            c.playVideo();
        }
    }
    function Ku() {
        if (Vu) {
            var a = window.location.hash;
            if (a != Xu) {
                Xu = a;
                a = te(a);
                if ("t" in a && a.t != Au.t) {
                    Wu(mk(a.t), p);
                }
                Au = a;
            }
        }
    }
    function Ru() {
        return z("RESUME_COOKIE_NAME");
    }
    var Mu = [];
    var Vu = p;
    var Xu = "";
    var Au = {};
    var Lu = 0;
    function Yu(a) {
        return function () {
            g(a);
        };
    } /*
    Portions of this code are from MochiKit, received by
    The Closure Authors under the MIT license. All other code is Copyright
    2005-2009 The Closure Authors. All Rights Reserved.
    */
    function Zu(a, b) {
        this.g = [];
        this.k = a;
        this.j = b || n;
    }
    q = Zu.prototype;
    q.Za = p;
    q.Ib = p;
    q.Ic = p;
    q.hf = p;
    q.Oc = p;
    q.Dc = 0;
    function $u(a, b) {
        if (a.Za) {
            if (a.e instanceof Zu) {
                $u(a.e);
            }
        } else {
            if (a.b) {
                var c = a.b;
                delete a.b;
                if (b) {
                    $u(c, b);
                } else {
                    c.Dc--;
                    if (c.Dc <= 0) {
                        $u(c);
                    }
                }
            }
            if (a.k) {
                a.k.call(a.j, a);
            } else {
                a.Oc = m;
            }
            if (!a.Za) {
                c = new av();
                bv(a);
                cv(a, p, c);
            }
        }
    }
    q.ud = function (a, b) {
        this.Ic = p;
        cv(this, a, b);
    };
    function cv(a, b, c) {
        a.Za = m;
        a.e = c;
        a.Ib = !b;
        dv(a);
    }
    function bv(a) {
        if (a.Za) {
            if (!a.Oc) {
                g(new ev());
            }
            a.Oc = p;
        }
    }
    q.Zg = function (a) {
        bv(this);
        cv(this, m, a);
    };
    function fv(a, b, c) {
        a.g.push([b, n, c]);
        if (a.Za) {
            dv(a);
        }
    }
    function gv(a) {
        return Pa(a.g, function (a) {
            return ja(a[1]);
        });
    }
    function dv(a) {
        if (a.i && a.Za && gv(a)) {
            s.clearTimeout(a.i);
            delete a.i;
        }
        if (a.b) {
            a.b.Dc--;
            delete a.b;
        }
        var b = a.e;
        var c = p;
        for (var d = p; a.g.length && !a.Ic;) {
            var e = a.g.shift();
            var f = e[0];
            var k = e[1];
            var e = e[2];
            if ((f = a.Ib ? k : f)) {
                try {
                    var l = f.call(e || a.j, b);
                    if (ea(l)) {
                        a.Ib = a.Ib && (l == b || l instanceof Error);
                        a.e = b = l;
                    }
                    if (b instanceof Zu) {
                        d = m;
                        a.Ic = m;
                    }
                } catch (r) {
                    b = r;
                    a.Ib = m;
                    if (!gv(a)) {
                        c = m;
                    }
                }
            }
        }
        a.e = b;
        if (d) {
            d = b;
            l = u(a.ud, a, m);
            f = u(a.ud, a, p);
            d.g.push([l, f, h]);
            if (d.Za) {
                dv(d);
            }
            b.hf = m;
        }
        if (c) {
            a.i = s.setTimeout(Yu(b), 0);
        }
    }
    function ev() {
        ra.call(this);
    }
    x(ev, ra);
    ev.prototype.message = "Deferred has already fired";
    ev.prototype.name = "AlreadyCalledError";
    function av() {
        ra.call(this);
    }
    x(av, ra);
    av.prototype.message = "Deferred was canceled";
    av.prototype.name = "CanceledError";
    var hv;
    var iv;
    function jv() {
        var a = kv(z("VIDEO_ID"));
        fv(a, function (a) {
            var c = K("watch-related");
            c.innerHTML = a.html;
            Aj(c);
        });
        iv = a;
    }
    function lv(a) {
        var b;
        var c = Q("/related_ajax", {
            H: a,
            onError: function (a, c) {
                var f = b;
                bv(f);
                cv(f, p, c);
            },
            B: function (a, c) {
                b.Zg(c);
            }
        });
        return (b = new Zu(function () {
            c.abort();
        }));
    }
    function kv(a, b, c) {
        a = {
            video_id: a,
            action_related_videos: 1
        };
        if (b) {
            a.start = b;
        }
        if (c) {
            a.count = c;
        }
        return lv(a);
    }
    function mv(a, b, c, d, e) {
        this.C = a;
        this.Jc = p;
        a = ie() + "/share_ajax";
        c = {
            action_get_email: 1,
            video_id: c,
            list: d
        };
        if (e) {
            c.new_share = 1;
        }
        Q(a, {
            format: "JSON",
            H: c,
            B: function (a, c) {
                this.C.innerHTML = c.email_html;
                this.Sb();
                this.focus();
                var d = c.sharing_binary_url;
                if (d) {
                    nv(this, d, c.contacts, b);
                }
            },
            Q: this
        });
    }
    q = mv.prototype;
    q.Sb = function () {
        this.N = this.C.getElementsByTagName("form")[0];
        T(this.N, "submit", u(this.lf, this));
        M("share-email-send", this.N);
        this.Gc = M("share-email-success", this.C);
        this.i = M("share-email-remail", this.Gc);
        T(
            this.i,
            "click",
            u(function () {
                ov(this);
                this.focus();
            }, this)
        );
        this.e = M("share-email-recipients", this.C);
        this.b = M("share-email-note", this.C);
        this.g = M("share-email-preview-note", this.C);
        T(this.b, "keyup", u(this.kf, this));
    };
    function nv(a, b, c, d) {
        Hb(
            b,
            u(function () {
                var a = t("yt.sharing.ContactTools");
                if (a) {
                    a.createContactTools(this.e, n, c, d);
                }
            }, a)
        );
    }
    q.qb = function () {
        if (this.N) {
            if (this.Jc) {
                ov(this);
            }
            this.focus();
        }
    };
    q.focus = function () {
        this.e.focus();
    };
    function ov(a) {
        a.Jc = p;
        a.e.value = "";
        a.b.value = "";
        a.g.innerHTML = "";
        X(a.Gc);
        W(a.N);
    }
    q.kf = function () {
        var a = this.b.value;
        var a = a.substring(0, 300);
        var a = wa(a);
        var a = a.replace(/\n/g, "<br>");
        this.g.innerHTML = a;
    };
    q.lf = function (a) {
        a.preventDefault();
        var b = Zc("button", n, this.N)[0];
        b.disabled = m;
        var c = M("share-email-captcha", this.C);
        var d = M("share-email-error", this.C);
        var e = M("yt-alert-content", d);
        a = ie() + je(this.N.action);
        Q(a, {
            format: "JSON",
            method: "POST",
            Gd: Od(this.N),
            B: function () {
                this.Jc = m;
                W(this.Gc);
                X(this.N);
                X(d);
                X(c);
            },
            onError: function (a, b) {
                if (b.captcha_html) {
                    c.innerHTML = b.captcha_html;
                    W(c);
                }
                if (b.errors) {
                    e.innerHTML = b.errors.join("<br>");
                    W(d);
                }
            },
            ka: function () {
                b.disabled = p;
            },
            Q: this
        });
    };
    function pv(a, b, c, d) {
        this.C = a;
        this.Lb = d || p;
        a = ie() + "/share_ajax";
        b = {
            action_get_embed: 1,
            video_id: b,
            list: c
        };
        if (this.Lb) {
            b.new_share = 1;
        }
        Q(a, {
            format: "JSON",
            H: b,
            B: function (a, b) {
                this.C.innerHTML = b.embed_html;
                this.Hf = b.legacy_url;
                this.Gf = b.legacy_code;
                this.eb = b.iframe_url;
                this.Ff = b.iframe_code;
                this.Yc = b.alternate_embed_urls;
                this.Sb();
                var c = Xi.getInstance();
                if (this.cb) {
                    this.cb.checked = !bj(0, ej.je);
                }
                this.kc.checked = bj(0, ej.ie);
                if (this.bb) {
                    this.bb.checked = bj(0, ej.ke);
                }
                c = c.get("ems");
                t: if (this.Lb) {
                    if (c == "custom") {
                        W(K("share-embed-customize"));
                    }
                    for (var d = 0; d < this.Xa.length; d++) {
                        var r = this.Xa[d];
                        if (r.value == c) {
                            r.selected = m;
                            Kh.getInstance().ib(this.Ia);
                            break t;
                        }
                    }
                    this.Xa[0].selected = m;
                    Kh.getInstance().ib(this.Ia);
                } else {
                    (c in this.xa ? this.xa[c] : kb(this.xa)).select();
                }
                qv(this);
                this.qb();
            },
            Q: this
        });
    }
    q = pv.prototype;
    q.rb = 0;
    q.Hb = 0;
    q.Sb = function () {
        this.b = M("share-embed-code", this.C);
        T(this.b, "click", u(this.eg, this));
        if (this.Lb) {
            rv(this);
            T(K("embed-with-playlist"), "click", u(this.F, this));
            T(K("embed-with-playlist-current"), "click", u(this.D, this));
            T(K("embed-with-playlist-first"), "click", u(this.A, this));
        } else {
            sv(this);
        }
        tv(this);
    };
    function sv(a) {
        var b = M("share-embed-size-list", a.C);
        var c = L("share-embed-size-radio", b);
        a.xa = {};
        y(
            c,
            function (a) {
                if (!J(a, "share-embed-size-radio-custom")) {
                    a = new uv(a);
                    this.xa[a.name] = a;
                }
            },
            a
        );
        var c = kb(a.xa).width / kb(a.xa).height;
        var d = M("share-embed-size-radio-custom", b);
        var c = new vv(d, c);
        a.xa[c.name] = c;
        a.k = c;
        V(b, "click", u(a.Mg, a), "share-embed-size");
        b = M("share-embed-customize", b);
        T(b, "keyup", u(a.Ng, a));
    }
    function rv(a) {
        a.Ia = K("embed-layout-options");
        a.Xa = Zc("option", n, a.Ia);
        var b = parseInt(S(a.Xa[0], "width"), 10);
        var c = parseInt(S(a.Xa[0], "height"), 10);
        a.g = b / c;
        T(
            a.Ia,
            "change",
            u(function () {
                var a = this.Ia.options[Math.max(this.Ia.selectedIndex, 0)];
                var a = !a ? n : a.value || a.text;
                Xi.getInstance().set("ems", a);
                dj();
                qv(this);
                var b = K("share-embed-customize");
                if (a == "custom") {
                    W(b);
                } else {
                    X(b);
                    this.focus();
                }
            }, a)
        );
        b = K("share-embed-customize");
        a.i = M("share-embed-size-custom-width", b);
        a.e = M("share-embed-size-custom-height", b);
        T(a.i, "keyup", u(a.jg, a));
        T(a.e, "keyup", u(a.ig, a));
    }
    q.jg = function () {
        this.rb = parseInt(this.i.value, 10);
        this.Hb = Math.round(this.rb / this.g) || 0;
        this.e.value = this.Hb + "";
        qv(this);
    };
    q.ig = function () {
        this.Hb = parseInt(this.e.value, 10);
        this.rb = Math.round(this.Hb * this.g) || 0;
        this.rb.value = this.rb + "";
        qv(this);
    };
    function tv(a) {
        var b = {};
        var c = L("share-embed-option", a.C);
        y(c, function (a) {
            b[a.name] = a;
        });
        a.cb = b["show-related"];
        if (a.cb) {
            T(a.cb, "click", u(a.Fg, a));
        }
        a.kc = b["delayed-cookies"];
        T(a.kc, "click", u(a.Eg, a));
        a.j = b["use-https"];
        T(a.j, "click", u(a.Hg, a));
        a.bb = b["use-flash-code"] || n;
        if (a.bb) {
            T(a.bb, "click", u(a.Gg, a));
        }
        a.backtubeVersion = b["embed-version"]; // backtube: the "Player version" menu
        T(a.backtubeVersion, "change", u(qv, n, a));
    }
    q.qb = function () {
        this.focus();
    };
    q.focus = function () {
        if (this.b) {
            this.b.focus();
            this.b.select();
        }
    };
    function qv(a) {
        var b = a.Ff;
        var c = a.eb;
        if (a.bb && a.bb.checked) {
            b = a.Gf;
            c = a.Hf;
        }
        if (a.kc.checked) {
            c = c.replace("youtube.com", "youtube-nocookie.com");
        }
        if (a.j.checked) {
            c = c.split("//");
            c[0] = "https:";
            c = c.join("//");
        }
        var d = {};
        if (a.cb && !a.cb.checked) {
            d.rel = 0;
        }
        if (a.backtubeVersion) { // backtube
            d.version = a.backtubeVersion.value;
        }
        c = xe(c, d);
        if (a.Lb) {
            var e = a.Ia.options[Math.max(a.Ia.selectedIndex, 0)];
            if (e) {
                if (e.value == "custom") {
                    d = {
                        width: a.rb,
                        height: a.Hb
                    };
                } else {
                    d = parseInt(S(e, "width"), 10);
                    e = parseInt(S(e, "height"), 10);
                    d = {
                        width: d,
                        height: e
                    };
                }
            } else {
                d = {
                    width: 0,
                    height: 0
                };
            }
        } else {
            d = wv(a);
        }
        if (!d.width || d.width < 200) {
            if (a.Lb) {
                d = parseInt(S(a.Xa[0], "width"), 10);
                e = parseInt(S(a.Xa[0], "height"), 10);
                d = {
                    width: d,
                    height: e
                };
            } else {
                d = kb(a.xa);
            }
        }
        b = b.replace(/__url__/g, wa(c));
        b = b.replace(/__width__/g, d.width + "");
        b = b.replace(/__height__/g, d.height + "");
        b = wa(b);
        if (b != a.b.innerHTML) {
            a.b.innerHTML = b;
        }
    }
    function wv(a) {
        a = pb(a.xa, function (a) {
            return a.b.checked;
        });
        if (!a) {
            return {
                width: 0,
                height: 0
            };
        } else {
            return {
                width: a.width,
                height: a.height
            };
        }
    }
    q.Fg = function () {
        var a = this.cb.checked;
        Xi.getInstance();
        cj(ej.je, !a);
        dj();
        qv(this);
    };
    q.Eg = function () {
        var a = this.kc.checked;
        Xi.getInstance();
        cj(ej.ie, a);
        dj();
        qv(this);
    };
    q.Hg = function () {
        qv(this);
    };
    q.Gg = function () {
        var a = this.bb.checked;
        Xi.getInstance();
        cj(ej.ke, a);
        dj();
        qv(this);
    };
    q.eg = function () {
        this.focus();
    };
    q.Mg = function (a) {
        a = M("share-embed-size-radio", a.currentTarget);
        a = this.xa[a.value];
        a.select();
        Xi.getInstance().set("ems", a.name);
        dj();
        qv(this);
        if (a != this.k) {
            this.focus();
        }
    };
    q.Ng = function () {
        qv(this);
    };
    function uv(a) {
        this.name = a.value;
        this.b = a;
        this.width = parseInt(S(this.b, "width"), 10);
        this.height = parseInt(S(this.b, "height"), 10);
    }
    uv.prototype.select = function () {
        this.b.checked = m;
        var a = Ad(this.b, "li");
        var b = Ad(a, "ul");
        var b = Zc("li", "selected", b);
        y(b, function (a) {
            H(a, "selected");
        });
        G(a, "selected");
    };
    function vv(a, b) {
        uv.call(this, a);
        this.i = b;
        var c = Ad(a, "li");
        this.g = M("share-embed-size-custom-width", c);
        this.e = M("share-embed-size-custom-height", c);
        T(this.g, "keyup", u(this.k, this));
        T(this.e, "keyup", u(this.j, this));
    }
    x(vv, uv);
    vv.prototype.k = function () {
        this.width = parseInt(this.g.value, 10);
        this.height = Math.round(this.width / this.i) || 0;
        this.e.value = this.height + "";
    };
    vv.prototype.j = function () {
        this.height = parseInt(this.e.value, 10);
        this.width = Math.round(this.height * this.i) || 0;
        this.g.value = this.width + "";
    };
    pv.prototype.F = function (a) {
        if (a.target.checked) {
            a = Ad(K("embed-with-playlist-first"), "li");
            a = J(a, "yt-uix-button-menu-item-selected") ? "first" : "default";
        } else {
            a = "nolist";
        }
        this.eb = this.Yc[a] || this.eb;
        qv(this);
    };
    pv.prototype.D = function () {
        this.eb = this.Yc["default"] || this.eb; // backtube: IE8 rejects .default
        qv(this);
    };
    pv.prototype.A = function () {
        this.eb = this.Yc.first || this.eb;
        qv(this);
    };
    function xv(a, b, c, d, e, f, k, l) {
        this.C = a;
        this.Y = b || n;
        this.A = c || n;
        this.V = p;
        this.D = k || p;
        this.Ca = l || n;
        yv(this, d);
    }
    var zv = {
        FACEBOOK: "share_facebook",
        BLOGGER: "share_blogger",
        TWITTER: "share_twitter",
        GOOGLEPLUS: "share_gplus"
    };
    function Av(a) {
        var b = ["h", "m", "s"];
        var c = bb(b);
        c.reverse();
        var d = {};
        a = a.toLowerCase().match(/\d+\s*[hms]?/g) || [];
        a = Na(a, function (a) {
            var b = (a.match(/[hms]/) || [""])[0];
            if (b) {
                d[b] = parseInt(a.match(/\d+/)[0], 10);
                return p;
            } else {
                return m;
            }
        });
        for (a.reverse(); a.length && c.length;) {
            var e = c.shift();
            if (!(e in d)) {
                d[e] = parseInt(a.shift(), 10);
            }
        }
        if (a.length || d.s > 59 || d.m > 59 || d.h > 9) {
            return n;
        }
        var f = "";
        y(b, function (a) {
            if (d[a]) {
                f += d[a] + a;
            }
        });
        return f || n;
    }
    function yv(a, b) {
        var c = ie() + "/share_ajax";
        var d = {
            action_get_share_box: 1,
            video_id: a.Y,
            list: a.A,
            feature: a.Ca
        };
        if (a.D) {
            d.new_share = 1;
        }
        Q(c, {
            format: "JSON",
            H: d,
            B: function (a, c) {
                this.C.innerHTML = c.share_html;
                this.Rd = c.url_short;
                this.Qd = c.url_long;
                this.vg = c.lang;
                this.Ec = n;
                if ("session_index" in c) {
                    this.Ec = c.session_index;
                }
                this.Xd = n;
                if ("delegated_session_id" in c) {
                    this.Xd = c.delegated_session_id;
                }
                this.Sb();
                if (b) {
                    b();
                }
                this.qb();
            },
            Q: a
        });
    }
    q = xv.prototype;
    q.Sb = function () {
        var a = M("share-panel-show-url-options");
        T(a, "click", u(this.Zf, this));
        a = M("share-panel-show-more");
        T(a, "click", u(this.Uf, this));
        a = M("share-panel-services", this.C);
        T(a, "click", u(this.Vf, this));
        a = M("share-panel-embed", this.C);
        T(a, "click", u(this.Sf, this));
        a = M("share-panel-email", this.C);
        T(a, "click", u(this.Rf, this));
        if ((a = M("share-panel-hangout", this.C))) {
            T(a, "click", u(this.Tf, this));
        }
        this.i = M("share-panel-url", this.C);
        T(this.i, "click", u(this.$f, this));
        T(
            this.i,
            "focus",
            u(function () {
                G(this.i, "focused");
            }, this)
        );
        T(
            this.i,
            "blur",
            u(function () {
                H(this.i, "focused");
            }, this)
        );
        this.ua = M("share-panel-long-url", this.C);
        this.va = M("share-panel-start-at-container", this.C);
        this.k = M("share-panel-start-at", this.C);
        this.g = M("share-panel-start-at-time", this.C);
        T(this.g, "change", u(this.Qf, this));
        T(this.g, "click", u(this.Yf, this));
        T(
            this.g,
            "focus",
            u(function () {
                G(this.g, "focused");
            }, this)
        );
        T(
            this.g,
            "blur",
            u(function () {
                H(this.g, "focused");
            }, this)
        );
        this.ma = M("share-panel-hd", this.C);
        this.F = M("share-panel-url-options", this.C);
        T(this.F, "click", u(this.Mb, this));
        this.L = M("share-panel-services", this.C);
        this.da = M("share-panel-buttons", this.C);
        a = M("share-panel-show-more", this.C);
        T(a, "click", u(this.Xf, this));
        V(this.C, "click", u(this.Wf, this), "share-service-button");
        if (this.D) {
            V(this.C, "click", u(this.ag, this), "share-service-expand-arrow");
            this.j = M("share-panel-services-container", this.C);
            T(K("share-with-playlist"), "click", u(this.dg, this));
            T(K("share-with-playlist-current"), "click", u(this.bg, this));
            T(K("share-with-playlist-first"), "click", u(this.cg, this));
        }
    };
    q.ag = function (a) {
        var b = N(a.target, "secondary");
        a = M("overlay", b);
        var c = J(b, "expanded");
        var d = document.body.getAttribute("dir") == "rtl" ? "right" : "left";
        var e = c ? "0px" : Kf(b).width + "px";
        a.style[d] = e;
        a = c ? fj(a) : 0;
        C(function () {
            Vc(b, "expanded");
        }, a);
    };
    q.qb = function () {
        this.Mb();
        if (this.i && !J(this.i, "focused")) {
            this.i.focus();
            this.i.select();
        }
    };
    q.Mb = function () {
        if (!J(this.i, "focused")) {
            var a = this.Rd;
            if (this.ua && this.ua.checked) {
                a = this.Qd;
            }
            var b = {};
            if (this.ma && this.ma.checked) {
                b.hd = 1;
            }
            var c = !this.k.disabled && this.k.checked && Av(this.g.value);
            if (c) {
                b.t = c;
            }
            a = ve(a, b);
            b = (b = z("CONVERSION_CONFIG_DICT")) ? jf(b.uid) : n;
            if ((b = (c = kf()) ? c : b && b.aid ? b.aid : n)) {
                a += ye("#", {
                    aid: b
                });
            }
            if (this.i.value != a) {
                this.i.value = a;
            }
        }
    };
    q.Qf = function () {
        this.V = m;
        this.k.checked = m;
        this.Mb();
    };
    q.Yf = function () {
        this.k.checked = m;
        if (!this.g.value.match(/[1-9]/)) {
            this.g.value = "";
        }
    };
    q.$f = function () {
        this.i.select();
    };
    q.Rf = function () {
        var a = Fh.getInstance();
        Hh(a, this.da);
        Hh(a, this.F);
        Hh(a, this.L);
        if (this.e) {
            X(this.e);
        }
        if (this.j) {
            X(this.j);
        }
        if (!this.b) {
            this.b = M("share-panel-email-container", this.C);
        }
        xg(this.b);
        if (!S(this.b, "disabled") && wg(this.b)) {
            if (this.$) {
                this.$.qb();
            } else {
                this.$ = new mv(this.b, this.Ec, this.Y, this.A, this.D);
            }
        }
        hf("share_mail");
    };
    q.Tf = function () {
        var a = z("PLAYER_REFERENCE");
        if (a && a.pauseVideo) {
            a.pauseVideo();
        }
        var a = ve("https://talkgadget.google.com/hangouts", {
            hl: this.vg,
            authuser: this.Ec,
            eid: this.Xd,
            gid: "youtube",
            gd: this.Y,
            hs: 5
        });
        var b = window.screen.height;
        var c = Math.min(window.screen.width * 0.9, 1000);
        var b = Math.min(b * 0.9, 800);
        sf("HANGOUT", this.Y + "");
        Vi(a, {
            width: c,
            height: b
        });
    };
    q.Sf = function () {
        var a = Fh.getInstance();
        Hh(a, this.da);
        Hh(a, this.F);
        Hh(a, this.L);
        if (this.b) {
            X(this.b);
        }
        if (this.j) {
            X(this.j);
        }
        if (!this.e) {
            this.e = M("share-panel-embed-container", this.C);
        }
        xg(this.e);
        if (!S(this.e, "disabled") && wg(this.e)) {
            if (this.ea) {
                this.ea.qb();
            } else {
                this.ea = new pv(this.e, this.Y, this.A, this.D);
            }
        }
        hf("share_embed");
    };
    q.Wf = function (a) {
        a = S(a.currentTarget, "service-name") || "";
        if ((a = zv[a])) {
            hf(a);
        }
    };
    q.Zf = function () {
        Hh(Fh.getInstance(), this.L);
        if (this.b) {
            X(this.b);
        }
        if (this.e) {
            X(this.e);
        }
    };
    q.Uf = function () {
        Hh(Fh.getInstance(), this.F);
        if (this.b) {
            X(this.b);
        }
        if (this.e) {
            X(this.e);
        }
    };
    q.Xf = function () {
        Bv(this);
    };
    q.Vf = function () {
        Bv(this);
        if (this.j) {
            W(this.j);
        }
    };
    function Bv(a) {
        if (a.b) {
            X(a.b);
        }
        if (a.e) {
            X(a.e);
        }
    }
    q.dg = function (a) {
        Cv(this);
        var b = p;
        if (a.target.checked) {
            b = Ad(K("share-with-playlist-first"), "li");
            b = J(b, "yt-uix-button-menu-item-selected");
        }
        Dv(this, a.target.checked, b);
    };
    function Ev(a) {
        K("share-with-playlist").checked = m;
        Cv(a);
    }
    function Cv(a) {
        var b = K("share-with-playlist").checked;
        a.k.disabled = b;
        a.g.disabled = b;
        if (a.D && a.va) {
            vg(a.va, !b);
        }
    }
    q.bg = function () {
        Ev(this);
        Dv(this, m);
    };
    q.cg = function () {
        Ev(this);
        Dv(this, m, m);
    };
    function Dv(a, b, c) {
        var d = {
            action_get_share_urls: 1,
            video_id: a.Y
        };
        if (b) {
            d.list = a.A;
        }
        if (c) {
            d.use_first_video = m;
        }
        Q("share_ajax", {
            format: "JSON",
            H: d,
            B: function (a, b) {
                this.Rd = b.url_short;
                this.Qd = b.url_long;
                this.Mb();
                K("share-services-container").innerHTML = b.share_services_html;
            },
            Q: a
        });
    }
    var Fv = typeof DOMTokenList != "undefined";
    var Gv = Fv
        ? function (a) {
              return a.classList;
          }
        : function (a) {
              a = a.className;
              return (ha(a) && a.match(/\S+/g)) || [];
          };
    var Hv = Fv
        ? function (a, b) {
              return a.classList.contains(b);
          }
        : function (a, b) {
              return Ta(Gv(a), b);
          };
    var Iv = Fv
        ? function (a, b) {
              a.classList.add(b);
          }
        : function (a, b) {
              if (!Hv(a, b)) {
                  a.className += a.className.length > 0 ? " " + b : b;
              }
          };
    var Jv = Fv
        ? function (a, b) {
              a.classList.remove(b);
          }
        : function (a, b) {
              if (Hv(a, b)) {
                  a.className = Na(Gv(a), function (a) {
                      return a != b;
                  }).join(" ");
              }
          };
    function Kv() {
        this.b = {};
    }
    x(Kv, Vg);
    ca(Kv);
    Kv.prototype.U = "tabs";
    Kv.prototype.register = function () {
        $(this, "click", this.e, "tab");
    };
    Kv.prototype.e = function (a) {
        var b = this.X(a);
        var c = Y(this, "selected");
        var d = this.o(b, "uix-tabs-selected-extra-class");
        if ((b = M(c, b))) {
            var e = Lv(this, b);
            Jv(b, c);
            if (d) {
                Jv(b, d);
            }
            X(e);
        }
        b = Lv(this, a);
        Iv(a, c);
        if (d) {
            Iv(a, d);
        }
        W(b);
    };
    function Lv(a, b) {
        var c = a.o(b, "uix-tabs-target-id");
        return K(c);
    }
    function Mv(a) {
        var b = K("insight-optout-form");
        if (b) {
            Ee(b, {
                format: "XML",
                H: {
                    opt_out: a
                },
                B: function () {
                    var b = K("insight-public");
                    Uc(K("insight-private"), "selected", a);
                    Uc(b, "selected", !a);
                },
                ka: function (a, b) {
                    K("insight-optout-response").innerHTML = "error_message" in b ? b.error_message : "";
                }
            });
        }
    }
    function Nv() {
        var a = K("stats-opt-out-chbox");
        if (a) {
            T(a, "change", function () {
                Mv(!a.checked);
            });
        }
        Ug(Kv);
    }
    function Ov(a, b, c) {
        c = c || {};
        Le(u(Pv, s, a, b, c), c.onError);
    }
    function Pv(a, b, c) {
        var d = {};
        if (b === 0) {
            d.action_like_video = 1;
        } else if (b === 1) {
            d.action_dislike_video = 1;
        } else {
            d.action_indifferent_video = 1;
        }
        d.video_id = a;
        d.plid = c.rg;
        a = {
            screen: ue({
                h: screen.height,
                w: screen.width,
                d: screen.colorDepth
            }),
            session_token: B("watch_actions_ajax")
        };
        if (c.Wd) {
            a.station_id = c.Wd;
        }
        Q("/watch_actions_ajax", {
            format: "XML",
            method: "POST",
            H: d,
            G: a,
            B: c.B,
            onError: c.onError,
            ka: c.ka
        });
        if (b === 0) {
            hf("like");
        } else if (b === 1) {
            hf("dislike");
        }
    }
    function Qv(a, b) {
        this.k = a;
        this.D = b;
        this.g = K("watch-like-dislike-buttons");
        this.i = "action-panel-details";
        var c = S(this.g, "vote-state");
        var c = parseInt(c, 10);
        if (isNaN(c)) {
            c = 2;
        }
        Sf(this.g, "vote-state");
        this.j = c;
        this.b = [];
        this.e = [];
        Rv(this);
        Sv(this, this.i);
        t: {
            c = te(window.location.hash).action;
            if (c == "share") {
                this.rd();
            } else if (c == "flag") {
                c = K("watch7-secondary-actions");
                kh(ah.getInstance(), c);
                c = Tv(this, K("action-panel-report"));
                G(c, "yt-uix-button-toggled");
                Sv(this, "action-panel-report");
                Uv("action-panel-report");
            } else {
                break t;
            }
            K("watch7-headline").scrollIntoView();
        }
    }
    var Vv = {
        "action-panel-details": 1,
        "action-panel-share": 2,
        "action-panel-addto": 3,
        "action-panel-transcript": 4,
        "action-panel-stats": 5,
        "action-panel-report": 6,
        "action-panel-login": 7,
        "action-panel-ratings-disabled": 8,
        "action-panel-rental-required": 9,
        "action-panel-error": 10
    };
    function Uv(a) {
        switch (a) {
            case "action-panel-share":
                hf("share");
                break;
            case "action-panel-addto":
                hf("add_to_playlist");
        }
    }
    function Rv(a) {
        a.e.push(D("player-share", a.rd, a));
        a.e.push(D("player-sentiment", a.Lf, a));
        a.e.push(D("livestreaming-likes-updated", a.Nf, a));
        a.b.push(V(a.k, "click", u(a.Kf, a), "action-panel-trigger"));
        if (z("LOGGED_IN")) {
            var b = K("watch-dislike");
            a.b.push(T(K("watch-like"), "click", u(a.Jf, a)));
            a.b.push(T(b, "click", u(a.If, a)));
        }
        var c = K("donation-box");
        if (c) {
            var d = M("google-checkout-price", c);
            a.b.push(
                T(d, "change", function () {
                    M("google-checkout-donate", c).disabled = d.selectedIndex < 1;
                })
            );
        }
        a.e.push(D("watch-video-liked", u(a.Mf, a)));
    }
    q = Qv.prototype;
    q.Jf = function () {
        var a = this.j == 0 ? 2 : 0;
        if (Wv(this)) {
            Xv(this, a);
        }
    };
    q.If = function () {
        var a = this.j == 1 ? 2 : 1;
        if (Wv(this)) {
            Xv(this, a);
        }
    };
    function Xv(a, b) {
        var c = z("VIDEO_ID");
        Yv(p);
        Ov(c, b, {
            rg: z("PLAYBACK_ID"),
            Wd: z("STATION_ID"),
            B: u(function (a, e) {
                if (b == 0) {
                    E("watch-video-liked");
                    Tc(this.g, "disliked", "liked");
                } else if (b == 1) {
                    E("watch-video-disliked");
                    Tc(this.g, "liked", "disliked");
                } else {
                    H(this.g, "liked", "disliked");
                }
                var f = K("watch-like");
                var k;
                if ((k = b == 0 ? S(f, "unlike-tooltip") : S(f, "like-tooltip"))) {
                    Sf(f, "tooltip-text");
                    f.title = k;
                }
                this.j = b;
                if (b == 0 && e.show_feed_privacy_dialog == "True") {
                    E("SHOW-FEED-PRIVACY-LIKE-DIALOG", c);
                }
            }, a),
            onError: u(function () {
                Zv(this, "action-panel-error");
            }, a),
            ka: u(function () {
                Yv(m);
            }, a)
        });
    }
    function Yv(a) {
        var b = K("watch-like-dislike-buttons");
        C(function () {
            bg(b, a);
        }, 0);
    }
    q.Mf = function () {
        var a = K("watch7-secondary-actions");
        kh(ah.getInstance(), a);
        a = Tv(this, K("action-panel-share"));
        G(a, "yt-uix-button-toggled");
        if (!bc) {
            Sv(this, "action-panel-share");
        }
    };
    q.rd = function () {
        var a = K("watch7-secondary-actions");
        kh(ah.getInstance(), a);
        a = Tv(this, K("action-panel-share"));
        G(a, "yt-uix-button-toggled");
        Sv(this, "action-panel-share");
        Uv("action-panel-share");
    };
    q.Lf = function (a) {
        if (Wv(this)) {
            Xv(this, a);
        }
    };
    function Wv(a) {
        if (!z("ALLOW_RATINGS")) {
            Zv(a, "action-panel-ratings-disabled");
            return p;
        } else if (!z("LOGGED_IN")) {
            Zv(a, "action-panel-login");
            return p;
        } else if (!z("YPC_CAN_RATE_VIDEO")) {
            Zv(a, "action-panel-rental-required");
            return p;
        } else if (z("YPC_SHOW_VPPA_CONFIRM_RATING") && !confirm($b("VPPA_CONFIRM"))) {
            return p;
        } else {
            return m;
        }
    }
    q.Kf = function (a) {
        a = S(a.currentTarget, "trigger-for");
        Sv(this, a);
        Uv(a);
    };
    function Sv(a, b) {
        if (b != "action-panel-none") {
            var c = K(b);
            var d = !!S(c, "auth-required");
            var c = !!S(c, "panel-loaded");
            if (d && !z("LOGGED_IN")) {
                Zv(a, "action-panel-login");
            } else if (c) {
                Zv(a, b);
            } else {
                switch (b) {
                    case "action-panel-details":
                        d = K("action-panel-details");
                        $v(a);
                        R(d, "panel-loaded", "true");
                        Zv(a, "action-panel-details");
                        break;
                    case "action-panel-share":
                        aw(a);
                        break;
                    case "action-panel-addto":
                        d = K("action-panel-addto");
                        new rn(d, z("VIDEO_ID"), ba);
                        R(d, "panel-loaded", "true");
                        Zv(a, "action-panel-addto");
                        break;
                    case "action-panel-transcript":
                        bw(a);
                        break;
                    case "action-panel-stats":
                        cw(a);
                        break;
                    case "action-panel-report":
                        dw(a);
                }
            }
        }
    }
    function $v(a) {
        var b = M("yt-uix-expander", K("action-panel-details"));
        if (b) {
            a.b.push(
                T(K("watch-description-content"), "click", function () {
                    if (J(b, "yt-uix-expander-collapsed")) {
                        var a = Fh.getInstance();
                        var d = a.X(b);
                        if (d) {
                            H(d, Y(a, "collapsed"));
                            a.oa(d, "expander-action");
                        }
                    }
                })
            );
            if (J(b, "yt-uix-expander-collapsed")) {
                a.b.push(
                    jg(b, function () {
                        var a = K("watch-source-videos-list");
                        if (a) {
                            sk(a);
                        }
                    })
                );
            }
        }
    }
    function aw(a) {
        var b = nk();
        var c = ok();
        var d = K("action-panel-share");
        var e = new xv(
            K("watch-actions-share-panel"),
            b,
            c,
            function () {
                X("watch-actions-share-loading");
            },
            0,
            0,
            m
        );
        var f = pk();
        var k = Xb(function () {
            var a = wg(d);
            if (!f || !a) {
                window.clearInterval(k);
            } else {
                var a = f.getCurrentTime();
                var b = Math.floor(a / 3600);
                var c = Math.floor((a % 3600) % 60);
                var a = (b > 0 ? b + ":" : "") + Ga(Math.floor((a % 3600) / 60), b > 0 ? 2 : 1) + ":" + Ga(c, 2);
                if (e.g && !J(e.g, "focused") && !e.V) {
                    e.g.value = a;
                    e.Mb();
                }
            }
        }, 1000);
        R(d, "panel-loaded", "true");
        Zv(a, "action-panel-share");
    }
    function cw(a) {
        var b = K("action-panel-stats");
        var c = u(function () {
            Zv(this, "action-panel-error");
        }, a);
        rk(function (a, e) {
            if (e) {
                b.innerHTML = a;
                Nv();
            } else {
                c();
            }
        });
        R(b, "panel-loaded", "true");
        Zv(a, "action-panel-stats");
    }
    function dw(a) {
        var b;
        var c = p;
        var d = p;
        var e = K("action-panel-report");
        var f = u(function () {
            Zv(this, "action-panel-error");
        }, a);
        Jb(z("REPORTVIDEO_CSS"));
        Hb(
            z("REPORTVIDEO_JS"),
            u(function () {
                c = m;
                if (d && c) {
                    ew(e, b);
                }
            }, a)
        );
        qk(
            u(function (a, l) {
                if (l) {
                    d = m;
                    b = a;
                    if (d && c) {
                        ew(e, b);
                    }
                } else {
                    f();
                }
            }, a)
        );
        R(e, "panel-loaded", "true");
        Zv(a, "action-panel-report");
    }
    function ew(a, b) {
        a.innerHTML = b;
        t("yt.www.report.reportvideo.init")(m);
    }
    function bw(a) {
        var b = K("action-panel-transcript");
        t("yt.www.watch.transcript.open")(function () {
            X("watch-actions-transcript-loading");
            W(K("watch-actions-transcript"));
        });
        R(b, "panel-loaded", "true");
        Zv(a, "action-panel-transcript");
    }
    function Zv(a, b) {
        var c = Vv[a.i];
        var d = Vv[b];
        var e = K(a.i);
        var f = K(b);
        var k = a.D;
        if (d == c) {
            H(k, "action-panel-transition");
            H(e, "action-panel-center", "action-panel-left", "action-panel-right");
            W(e);
        } else {
            a.i = b;
            W(e);
            k.style.height = k.clientHeight + "px";
            G(k, "action-panel-transition");
            if (d > c) {
                var l = "action-panel-right";
                var r = "action-panel-left";
            } else {
                l = "action-panel-left";
                r = "action-panel-right";
            }
            G(e, "action-panel-center");
            G(f, l);
            W(f);
            C(function () {
                H(e, "action-panel-center");
                G(e, r);
                H(f, l);
                G(f, "action-panel-center");
                C(function () {
                    X(e);
                    H(e, r);
                    H(f, "action-panel-center");
                    H(k, "action-panel-transition");
                    k.style.height = "";
                }, fj(f));
            }, 0);
        }
    }
    function Tv(a, b) {
        var c = L("action-panel-trigger", a.k);
        return Ra(c, function (a) {
            a = S(a, "trigger-for");
            return b.id == a;
        });
    }
    q.Nf = function (a, b, c, d) {
        var e = K("watch7-views-info");
        var f = M("likes-count", e);
        if (f) {
            td(f, a);
        }
        if ((a = M("dislikes-count", e))) {
            td(a, b);
        }
        if ((b = M("video-extras-sparkbar-likes", e))) {
            b.style.width = c + "%";
        }
        if ((c = M("video-extras-sparkbar-dislikes", e))) {
            c.style.width = d + "%";
        }
    };
    var fw;
    var gw;
    var hw =
        "pyv-feed-item-headline-dest-url pyv-feed-item-thumb-dest-url pyv-shelf-headline-dest-url pyv-shelf-thumb-dest-url pyv-medium-shelf-headline-dest-url pyv-medium-shelf-thumb-dest-url".split(
            " "
        );
    var iw = "";
    var jw = 0;
    function kw(a, b, c, d) {
        var e = Ra(b.media_template_data, function (a) {
            return !!a.imageUrl;
        });
        if (e) {
            a = {
                video_id: e.videoId,
                ad_type: a,
                headline: Ca(b.line1),
                image_url: e.imageUrl,
                description1: Ca(b.line2),
                description2: Ca(b.line3),
                channel_title: e.channelName
            };
            iw = Ca(b.url);
            if (!ta(b.creative_view_url == n ? "" : String(b.creative_view_url))) {
                fw = Ca(b.creative_view_url);
            }
            He("/pyv?" + ue(a), {
                method: "GET",
                update: c,
                onComplete: d
            });
        }
    }
    function lw(a) {
        if (a.length == 0) {
            mw();
            if (z("PYV_TRACK_RELATED_CTR")) {
                nw("watch-related", p);
                nw("watch-channel-videos-panel", p);
            }
        } else {
            var b = K("watch-channel-videos-panel");
            if (b && !z("IS_BRANDED_WATCH")) {
                G(b, "yt-uix-expander-collapsed");
            }
            kw("watch_related", a[0], n, function (a) {
                a = Ie(Fe(a.responseXML), "html_content") || "";
                var b = K(window.pyv_related_box_id || "watch-related");
                if (b) {
                    if (b.innerHTML.indexOf(a) != 0) {
                        b.insertBefore(id(a), b.firstChild);
                        if (z("PYV_TRACK_RELATED_CTR")) {
                            nw("watch-related", m);
                            nw("watch-channel-videos-panel", m);
                        }
                    }
                    if ((a = K("pyv-watch-related-dest-url"))) {
                        a.setAttribute("href", iw);
                    }
                    gf(fw);
                }
            });
        }
    }
    function mw() {
        var a = L("related-video-featured");
        y(a, function (a) {
            W(a);
        });
    }
    function ow() {
        var a = L("related-video-featured");
        if (a.length == 2) {
            if (J(a[0], "related-video-featured-booster")) {
                W(a[1]);
            } else {
                W(a[0]);
            }
        } else {
            y(a, function (a) {
                W(a);
            });
        }
    }
    function pw(a) {
        y(a, function (a) {
            var c = a.media_template_data[0];
            a.line1 = Ca(a.line1);
            a.line2 = Ca(a.line2);
            a.line3 = Ca(a.line3);
            a.url = Ca(a.url);
            c.imageUrl = Ca(c.imageUrl);
            c.channelName = Ca(c.channelName);
            if (c.imageUrl && c.imageUrl.indexOf("/vi/") != -1) {
                c.imageUrl = c.imageUrl.replace(/default\.jpg/, "hqdefault.jpg");
                c.imageUrl = c.imageUrl.replace(/\/([1-9])\.jpg/, "/hq$1.jpg");
            }
            var d = a.duration / 1000;
            var c = Math.floor(d / 3600);
            var e = d % 3600;
            var d = Math.floor(e / 60);
            var e = e % 60;
            var c = c ? sa("%s:%s:%s", c.toString(), Ga(d, 2), Ga(e, 2)) : sa("%s:%s", d.toString(), Ga(e, 2));
            a.duration = c;
        });
    }
    function qw(a) {
        gw = hq();
        var b = K("pyv-afc-client-ads");
        y(a, function (a) {
            var d = document.createElement("div");
            var e = a.media_template_data[0];
            d.innerHTML = iq(
                gw,
                {
                    title: a.line1,
                    second_line: a.line2,
                    third_line: a.line3,
                    url: a.url,
                    views: a.view_count,
                    length_seconds: a.duration,
                    video_id: e.videoId,
                    channel_name: e.channelName,
                    thumbnail_url: e.imageUrl
                },
                n,
                m
            );
            b.appendChild(d);
        });
    }
    function nw(a, b) {
        var c = K(a);
        if (c) {
            c = Zc("li", "video-list-item", c);
            y(c, function (a, c) {
                var f = Zc("a", n, a);
                y(f, function (a) {
                    var d = a.getAttribute("href");
                    if (d && unescape(d).match(/\/watch(\?|#!)v=/)) {
                        a.href = b ? a.href + ("&pvpos=" + c) : a.href + ("&pvnpos=" + c);
                    }
                });
            });
        }
    }
    function rw(a, b) {
        if (b) {
            jw = v();
        }
        var c = window.location.href;
        if (c.indexOf("#") == c.length - 1 && tc) {
            window.location.hash = "#!";
        }
        var c = document.body;
        var d = Wc(c);
        var e = [];
        e.push("<!DOCTYPE html>");
        e.push("<html><head>", a, "</head><body>", "", "</body></html>");
        d = d.e("iframe", {
            frameborder: 0,
            style: "border:0;vertical-align:bottom;display: none",
            src: 'javascript:""'
        });
        c.appendChild(d);
        c = e.join("");
        e = d.contentDocument || d.contentWindow.document;
        e.open();
        e.write(c);
        e.close();
    }
    function sw() {
        var a = z("ADS_DATA");
        if (a) {
            tw(a);
            if (a.show_pyv) {
                rw(
                    "<script>var pyvOptions = " +
                        a.pyv_vars.iframe_json +
                        '; for (var key in pyvOptions) { window[key] = pyvOptions[key]; } window["google_ad_request_done"] = parent.yt.www.ads.pyv.pyvWatchAfcWithPpvCallback; </script><script src="//pagead2.googlesyndication.com/pagead/show_ads.js"></script>',
                    a.pyv_vars.measure_latency
                );
            } else {
                mw();
            }
            if (a.use_gut) {
                Gb("//www.googletagservices.com/tag/js/gpt.js");
                Hb("//www.googletagservices.com/tag/js/gpt.js", function () {
                    uw(a.gut_vars.tag);
                });
            }
            if (a.show_afv || a.show_afc) {
                Gb("//pagead2.googlesyndication.com/pagead/show_companion_ad.js");
                Hb("//pagead2.googlesyndication.com/pagead/show_companion_ad.js");
                Hb(
                    "//www.google.com/jsapi?autoload=%7B%22modules%22%3A%5B%7B%22name%22%3A%22ads%22%2C%22version%22%3A%221%22%2C%22callback%22%3A%22(function()%7B%7D)%22%2C%22packages%22%3A%5B%22content%22%5D%7D%5D%7D"
                );
            }
            if (a.show_afc) {
                vw(a);
            }
        }
    }
    function tw(a) {
        ww = [];
        if ("afv_vars" in a) {
            for (var b in a.afv_vars) {
                window[b] = a.afv_vars[b];
                ww.push(b);
            }
        }
    }
    function uw(a) {
        if (googletag) {
            xw = googletag.defineSlot(
                a,
                [
                    [300, 250],
                    [300, 60]
                ],
                "yt-gut-content"
            );
            xw.set("ad_type", "flash");
            xw.addService(googletag.companionAds());
            googletag.enableServices();
            a = xw.getSizes();
            yw = a[0];
            zw = a[1];
        }
    }
    function Aw(a, b) {
        if (!a) {
            a = "";
        }
        if (!b) {
            b = p;
        }
        var c = K("watch-channel-brand-div");
        if (c) {
            Uc(c, "collapsible", b);
        }
        if ((c = K("google_companion_ad_div"))) {
            c.innerHTML = a;
        }
        Bw();
    }
    function Cw(a, b) {
        var c = Math.round(Math.random() * 10000);
        return [
            '<iframe src="',
            a,
            '" name="ifr_300x',
            b,
            "ad",
            c,
            '" id="ifr_300x',
            b,
            "ad",
            c,
            '" width="300" height="',
            b,
            '" marginwidth="0" marginheight="0" hspace="0" vspace="0" frameborder="0" scrolling="no"></iframe>'
        ].join("");
    }
    function Dw(a) {
        return !!a.match("/subscribe_widget.*render=video_wall_companion");
    }
    function Ew(a) {
        a = a.replace(";dc_seed=", ";kmyd=watch-channel-brand-div;dc_seed=");
        var b = Cw(a, 250);
        a = Dw(a);
        Aw(b, a);
    }
    function Fw(a) {
        a = a.replace(";dc_seed=", ";kmyd=watch-longform-ad;dc_seed=");
        var b = Cw(a, 60);
        a = Dw(a);
        Aw(b, a);
    }
    function Gw(a, b) {
        var c = 250;
        if (a == "video") {
            c = 60;
        }
        var d = decodeURIComponent(b);
        Aw(
            [
                '<iframe name="fw_ad" id="fw_ad" ',
                'width="300" height="' + c + '" ',
                'marginwidth="0" marginheight="0" hspace="0" vspace="0" frameborder="0" scrolling="no"></iframe>'
            ].join("")
        );
        var e = K("fw_ad");
        if (e) {
            var e = e.contentWindow
                ? e.contentWindow
                : e.contentDocument.document
                  ? e.contentDocument.document
                  : e.contentDocument;
            var f = navigator.userAgent.toLowerCase();
            var c = f.indexOf("msie") != -1;
            var f = f.indexOf("opera") != -1;
            e.document.open();
            e.document.write(d);
            if (c || f) {
                C(function () {
                    e.document.close();
                }, 7500);
            } else {
                e.document.close();
            }
        }
    }
    function Bw() {
        E("watchads-adLoad");
    }
    function Hw(a) {
        window.google_ad_output = "html";
        if (a) {
            window.google_ad_height = "60";
            window.google_ad_format = "300x60_as";
        } else {
            window.google_ad_height = "250";
            window.google_ad_format = "300x250_as";
        }
        window.google_container_id = "google_companion_ad_div";
    }
    function Iw() {}
    function Jw() {
        Bw();
    }
    function vw(a) {
        var b = t("google.ads.Ad");
        if (b) {
            new b(a.afv_vars.google_ad_client, "google_companion_ad_div", a.afc_vars);
        } else {
            Kw = C(function () {
                vw(a);
            }, 200);
        }
    }
    var ww = n;
    var Kw = 0;
    var xw = n;
    var yw = n;
    var zw = n;
    function Lw() {
        this.b = [];
        this.g = 0;
        this.e = n;
        this.b.push(D("page-init", this.tf, this));
        this.b.push(D("page-resize", this.uf, this));
        this.b.push(D("player-state-change", this.wf, this));
        this.b.push(D("player-resize", this.vf, this));
    }
    q = Lw.prototype;
    q.tf = function (a) {
        this.e = a;
        this.uc();
    };
    q.uf = function (a) {
        this.e = a;
        this.uc();
    };
    q.wf = function () {};
    q.vf = function (a) {
        Mw(this, a);
    };
    function Mw(a, b) {
        var c = !!b;
        var d = K("watch7-container");
        var e = K("player");
        var f = K("watch7-sidebar");
        var k = fj(f);
        if (c) {
            c = k;
            G(d, "watch-wide");
            G(e, "watch-playlist-collapsed");
            a.g = C(u(a.uc, a), c);
        } else {
            c = k / 2;
            a.uc("small");
            a.g = C(function () {
                H(d, "watch-wide");
                H(e, "watch-playlist-collapsed");
            }, c);
            Aj(f);
            if ((f = K("watch7-playlist-tray-container"))) {
                f = fj(f);
                C(Xj, f + c);
            }
        }
    }
    q.uc = function (a) {
        var b = K("player");
        var c = J(K("watch7-container"), "watch-wide");
        var d = this.e;
        if (!c || a == "small") {
            H(b, "watch-medium", "watch-large");
        } else {
            c = !!z("ENABLE_AUTO_LARGE");
            d = z("GUIDE_ENABLED") ? d.width >= 1540 && d.height >= 1040 : d.width >= 1700 && d.height >= 1040;
            if (c && (d || a == "large")) {
                Tc(b, "watch-medium", "watch-large");
            } else {
                Tc(b, "watch-large", "watch-medium");
            }
        }
    };
    var Nw;
    var Ow;
    var Pw;
    function Qw(a) {
        if (Nw && !(Ow >= 3)) {
            var b = L("video-list-item", K("watch7-playlist-tray"));
            if (b && b.length) {
                var c =
                    ((Sa(b, function (a) {
                        return J(a, "playlist-bar-item-playing");
                    }) || 0) +
                        1 +
                        a) %
                    b.length;
                if ((b = od(b[c])) && b.href) {
                    t("spf.preload")(b.href, qa(Rw, Qw, a + 1));
                }
            }
        }
    }
    function Sw(a) {
        if (Nw && !(Ow >= 3)) {
            var b = L("video-list-item");
            if (b && b.length > a) {
                if ((b = od(b[a])) && b.href && !J(b, "related-channel") && !J(b, "video-list-item-link")) {
                    t("spf.preload")(b.href, qa(Rw, Sw, a + 1));
                } else {
                    Pw = C(qa(Sw, a + 1), 500);
                }
            }
        }
    }
    function Rw(a, b, c, d) {
        Ow++;
        if (Ow == 1 && d.swfcfg) {
            c = d.swfcfg.args;
            if ((d = wu) && d.preloadVideoByPlayerVars && c) {
                d.preloadVideoByPlayerVars(c);
            }
        }
        Pw = C(qa(a, b), 500);
    }
    function Tw(a) {
        this.C = a;
        this.e = 0;
        this.k = [];
        this.j = M("video-list", this.C);
        this.A = M("related-paging-prev", this.C);
        this.D = M("related-paging-next", this.C);
        this.g = this.j.children.length;
        this.i = {};
        this.i[0] = this.j.innerHTML;
        this.b = 60 / this.g;
        a = Math.floor(this.b);
        if (this.b == a) {
            this.b--;
        } else {
            this.b = a;
        }
    }
    q = Tw.prototype;
    q.dispose = function () {
        U(this.k);
        this.C = n;
    };
    q.init = function () {
        this.k.push(V(this.C, "click", u(this.Pg, this), "related-paging-next"));
        this.k.push(V(this.C, "click", u(this.Og, this), "related-paging-prev"));
    };
    function Uw(a) {
        var b = a.e;
        if (a.i[b]) {
            C(u(a.yd, a, b), 0);
        } else {
            G(a.C, "loading");
            var c = z("VIDEO_ID");
            var d = a.g + 1;
            var e = b * a.g;
            if (a.g + e > 60) {
                d = 60 - e;
            }
            fv(
                kv(c, e, d),
                function (a) {
                    H(this.C, "loading");
                    if (!(b > this.b)) {
                        var c = document.createElement("ul");
                        c.innerHTML = a.html;
                        a = c.children.length;
                        if (a < d && this.b > b) {
                            this.b = b;
                            Vw(this);
                        }
                        if (a) {
                            var e = c.children[this.g];
                            if (e) {
                                md(e);
                            }
                            this.i[b] = c.innerHTML;
                        }
                        if (b == this.e) {
                            if (a) {
                                this.yd(b);
                            } else {
                                Ww(this, this.b);
                            }
                        }
                    }
                },
                a
            );
        }
    }
    q.yd = function (a) {
        this.j.innerHTML = this.i[a];
        Aj(this.j);
    };
    function Vw(a) {
        a.D.disabled = a.e == a.b ? "disabled" : n;
        a.A.disabled = a.e == 0 ? "disabled" : n;
    }
    function Ww(a, b) {
        a.e = Math.min(Math.max(0, b), a.b);
        Vw(a);
        Uw(a);
    }
    q.Pg = function () {
        Ww(this, Math.min(this.e + 1, this.b));
    };
    q.Og = function () {
        Ww(this, Math.max(0, this.e - 1));
    };
    function Xw() {
        var a = K("watch7-action-buttons");
        var b = K("watch7-action-panels");
        vh = n;
        if (a && b) {
            vh = new Qv(a, b);
        }
        wh = new Lw();
        if ((a = parseInt(z("WATCH7_DELAYED_RELATED"), 10))) {
            hv = C(jv, a);
        }
        var a = K("watch-context-container");
        var b = K("appbar-context-container");
        var c;
        c = (c = z("VIDEO_ID")) ? bf("context-" + c, Dh) : n;
        var d;
        if (c) {
            if (window.yt.spf && c.propagated && a.children.length > 0) {
                if (c.open) {
                    R(a, "start-open", "true");
                }
                tq(c.clickindex);
                d = p;
            } else {
                d = m;
            }
        } else {
            d = p;
        }
        if (d) {
            jq(c, a, b);
            rq(a, c.open, b);
        }
        wp();
        T(document, "keypress", Dj);
        sw();
        Ej();
        if (z("BRANDED_BACKGROUND_IMAGE") || z("BRANDED_BACKGROUND_COLOR")) {
            G(K("guide-container"), "branded");
            a = K("player");
            b = z("BRANDED_BACKGROUND_IMAGE");
            c = z("BRANDED_BACKGROUND_COLOR");
            if (b) {
                a.style.background = "transparent url(" + b + ") no-repeat center top";
                if (J(document.body, "site-left-aligned")) {
                    a.style.backgroundPosition = "left top";
                }
            }
            if (c) {
                a.style.backgroundColor = c;
            }
        }
        if (window.yt.spf && z("WATCH_SPF_PRELOAD")) {
            Nw = m;
            Ow = 0;
            Pw = K("watch7-playlist-data") ? C(qa(Qw, 0), 5000) : C(qa(Sw, 0), 5000);
        }
        if (bc && (!document.documentMode || document.documentMode < 8)) {
            Yw.push(V(document.body, "click", Zw, "video-thumb"));
        }
        if (z("RELATED_PAGING")) {
            $w = new Tw(M("watch-sidebar-section"));
            $w.init();
        }
    }
    var $w = n;
    function ax() {
        if (vh) {
            var a = vh;
            U(a.b);
            a.b = [];
            dc(a.e);
            a.e = [];
            vh = n;
        }
        a = wh;
        Yb(a.g);
        dc(a.b);
        a.b = [];
        wh = n;
        if (iv) {
            $u(iv);
            iv = n;
        }
        if (hv) {
            Yb(hv);
            hv = 0;
        }
        ng(document, "keypress", xp);
        ng(document, "click", yp);
        vp = -2;
        ng(document, "keypress", Dj);
        Yb(Kw);
        zw = yw = xw = n;
        if (ww) {
            for (a = ww.length - 1; a >= 0; a--) {
                var b = ww[a];
                if (bc) {
                    window[b] = h;
                } else {
                    delete window[b];
                }
            }
            ww = [];
        }
        U(Gj);
        Gj = [];
        dc(Mj);
        Mj = [];
        Vj = n;
        Zj = ek = lk = p;
        Fj = n;
        if (fk) {
            Yb(fk);
            fk = n;
        }
        H(K("guide-container"), "branded");
        K("player").style.background = "";
        Nw = p;
        Yb(Pw);
        if ($w) {
            $w.dispose();
            $w = n;
        }
        U(Yw);
        Yw = [];
    }
    function Zw(a) {
        if (!Ad(a.target, "BUTTON")) {
            a.currentTarget.click();
        }
    }
    var Yw = [];
    var bx = ["ypc-container", "ypc-unsubscribe-link", "ypc-delayedloader-target"];
    var cx = 2;
    function dx() {
        if (z("YPC_LOADER_ENABLED")) {
            for (var a = 0; a < bx.length; a++) {
                if (M(bx[a])) {
                    ex();
                    break;
                }
            }
            D("ypc-delayedloader-load", ex);
        }
    }
    function ex(a) {
        if (cx) {
            Jb(z("YPC_LOADER_CSS"));
            var b = z("YPC_LOADER_CONFIGS");
            var c = function () {
                if (!(cx -= 1)) {
                    fx(a);
                }
            };
            Hb(z("YPC_LOADER_JS"), c);
            Q(b, {
                B: function (a, b) {
                    Wb(b.ajax_tokens);
                    Ub(b.configs);
                    Zb(b.messages);
                    c();
                }
            });
        } else if (a) {
            a();
        }
    }
    function fx(a) {
        y(z("YPC_LOADER_CALLBACKS"), function (a) {
            if ((a = t(a))) {
                a();
            }
        });
        if (a) {
            a();
        }
    }
    function gx(a, b, c) {
        this.g = S(a, "id");
        this.target = a;
        this.j = c;
        this.b = p;
    }
    gx.prototype.show = function () {
        this.b = p;
        C(u(this.i, this), 1000);
        if (!this.e && !this.j) {
            this.get();
        }
    };
    gx.prototype.i = function () {
        this.b = m;
        var a = Oh.getInstance();
        var b = a.X(this.j || this.target);
        if (Ad(b, "body")) {
            var c = rh(a, b).innerHTML || this.e;
            if (c) {
                var b = this.target;
                var d = a.X(b);
                if (d) {
                    var e = rh(a, d);
                    if (e) {
                        e.innerHTML = c;
                        if (J(d, Y(a, "active"))) {
                            c = ph(a, b, d);
                            qh(a, b, c);
                            W(c);
                        }
                    }
                }
            }
        }
    };
    gx.prototype.get = function () {
        var a = {
            method: "POST",
            ka: u(this.k, this),
            G: {
                external_channel_id: this.g,
                session_token: B("channel_details_ajax")
            }
        };
        Q("/channel_details_ajax", a);
    };
    gx.prototype.k = function (a, b) {
        if (b.html) {
            this.e = b.html;
            if (this.b) {
                this.i();
            }
        }
    };
    var hx = [];
    function ix(a, b, c) {
        a.timeOfStartCall = new Date().getTime();
        var d = c || s;
        var e = a.serverUri || "//www.google.com/tools/feedback";
        var f = d.GOOGLE_FEEDBACK_START;
        if (/iphone|ipad|ipod|android|blackberry|mini|windows\sce|windows\sphone|palm/i.test(navigator.userAgent)) {
            a.mobileWindow = window.open("");
        }
        d.GOOGLE_FEEDBACK_START_ARGUMENTS = arguments;
        if (f) {
            f.apply(d, arguments);
        } else {
            d = d.document;
            f = d.createElement("script");
            f.src = e + "/load.js";
            d.body.appendChild(f);
        }
    }
    var jx = p;
    var kx = "";
    function lx(a) {
        a = a.match(/[\d]+/g);
        a.length = 3;
        return a.join(".");
    }
    if (navigator.plugins && navigator.plugins.length) {
        var mx = navigator.plugins["Shockwave Flash"];
        if (mx) {
            jx = m;
            if (mx.description) {
                kx = lx(mx.description);
            }
        }
        if (navigator.plugins["Shockwave Flash 2.0"]) {
            jx = m;
            kx = "2.0.0.11";
        }
    } else if (navigator.mimeTypes && navigator.mimeTypes.length) {
        var nx = navigator.mimeTypes["application/x-shockwave-flash"];
        if ((jx = nx && nx.enabledPlugin)) {
            kx = lx(nx.enabledPlugin.description);
        }
    } else {
        try {
            var ox = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.7");
            var jx = m;
            var kx = lx(ox.GetVariable("$version"));
        } catch (px) {
            try {
                ox = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.6");
                jx = m;
                kx = "6.0.21";
            } catch (qx) {
                try {
                    ox = new ActiveXObject("ShockwaveFlash.ShockwaveFlash");
                    jx = m;
                    kx = lx(ox.GetVariable("$version"));
                } catch (rx) {}
            }
        }
    }
    var sx = kx;
    function tx(a) {
        if ((a = a.exec(nc()))) {
            return a[1];
        } else {
            return "";
        }
    }
    var ux = (function () {
        if (Vq) {
            return tx(/Firefox\/([0-9.]+)/);
        }
        if (F || rc) {
            return Ec;
        }
        if ($q) {
            return tx(/Chrome\/([0-9.]+)/);
        }
        if (ar) {
            return tx(/Version\/([0-9.]+)/);
        }
        if (Xq || Yq) {
            var a = /Version\/(\S+).*Mobile\/(\S+)/.exec(nc());
            if (a) {
                return a[1] + "." + a[2];
            }
        } else {
            if (Zq) {
                if ((a = tx(/Android\s+([0-9.]+)/))) {
                    return a;
                } else {
                    return tx(/Version\/([0-9.]+)/);
                }
            }
            if (Wq) {
                return tx(/Camino\/([0-9.]+)/);
            }
        }
        return "";
    })();
    var vx = {};
    var wx = [];
    function xx() {
        wx.push(D("player-ad-start", yx));
    }
    function zx() {
        dc(wx);
        wx = [];
    }
    function Ax() {
        if (!(F ? Ha(ux, "7") >= 0 && Ha(sx, "9") >= 0 : Vq ? Ha(ux, "3.5") >= 0 : ar ? Ha(ux, "5") >= 0 : $q)) {
            X("reportbug");
        }
    }
    function yx() {
        var a = K("movie_player");
        if (a && a.currentAdInformation) {
            a = a.currentAdInformation();
            if (a.adIds) {
                vx.ad_ids = a.adIds.join();
            }
            if (a.adSystems) {
                vx.ad_systems = a.adSystems.join();
            }
        }
    }
    function Bx() {
        Cx.push(T(window, "resize", Dx));
        Cx.push(T(window, "scroll", Ex));
        Xi.getInstance();
        var a = window.devicePixelRatio > 1;
        if (bj(0, ej.He) != a) {
            cj(ej.He, a);
            dj();
        }
        C(Fx, 0);
    }
    function Gx() {
        Yb(Hx);
        Ix = Hx = 0;
        U(Cx);
        Cx = [];
    }
    function Fx() {
        var a = bd(window);
        var b = dd(document);
        E("page-init", a, b);
    }
    function Dx() {
        Yb(Hx);
        Hx = C(function () {
            E("page-resize", bd(window));
        }, 200);
    }
    function Ex() {
        var a = dd(document);
        if (Math.abs(Ix - a.y) >= 50) {
            E("page-scroll", a);
        }
    }
    var Cx = [];
    var Hx = 0;
    var Ix = 0;
    var Jx;
    function Kx(a) {
        var b = M("feed-load-more-container");
        if (b && J(b, "scrolldetect")) {
            H(b, "scrolldetect");
        }
        var b = "yt-picker-" + a;
        var c = K(b + "-button");
        Lx(K(b + "-footer"), a, p, p, m);
        Ef(c);
    }
    function Lx(a, b, c, d, e) {
        if (!c) {
            if (Jx && Jx != a) {
                X(Jx);
            }
            Jx = a;
            if (e) {
                W(a);
            } else {
                Ag(a);
            }
        }
        if (d) {
            M("yt-close", a).focus();
        } else {
            c = {};
            c["action_" + b] = 1;
            c.base_url = z("CURRENT_URL");
            Q("/picker_ajax", {
                format: "JSON",
                method: "GET",
                H: c,
                B: u(Mx, n, a),
                onError: function () {
                    X(a);
                }
            });
        }
    }
    function Mx(a, b, c) {
        if (!c || !c.html) {
            X(a);
        } else {
            R(a, "loaded", 1);
            a.innerHTML = c.html;
            b = M("yt-picker-content", a);
            c = Zc(n, "yt-picker-section", b);
            y(c, u(Nx, n, Math.floor(b.offsetWidth / 180)));
            Ef(a);
            M("yt-close", a).focus();
        }
    }
    function Nx(a, b) {
        var c = Zc(n, "yt-picker-item", b);
        var d = Math.ceil(c.length / a);
        var e;
        var f = document.createElement("div");
        for (var k = 0; k < a; k++) {
            e = document.createElement("div");
            e.className = "yt-picker-grid";
            for (var l = d * k; l < d * (k + 1); l++) {
                if (c[l]) {
                    e.appendChild(c[l]);
                }
            }
            if (e.children.length) {
                f.appendChild(e);
            }
        }
        b.innerHTML = f.innerHTML;
    }
    var Ox = [];
    function Px() {
        for (var a = 0; a < document.forms.length; a++) {
            var b = p;
            for (var c = 0; c < Ox.length; c++) {
                if (document.forms[a].name == Ox[c]) {
                    b = m;
                }
            }
            c = document.forms[a];
            if (c.method.toLowerCase() == "post" && b == p) {
                var b = p;
                for (var d = 0; d < c.elements.length; d++) {
                    if (c.elements[d].name == z("XSRF_FIELD_NAME")) {
                        b = m;
                    }
                }
                if (!b) {
                    b = h;
                    b = z("XSRF_TOKEN");
                    d = document.createElement("input");
                    d.setAttribute("name", z("XSRF_FIELD_NAME"));
                    d.setAttribute("type", "hidden");
                    d.setAttribute("value", b);
                    c.appendChild(d);
                }
            }
        }
    }
    w("yt.www.watch.ads.setAdId", function (a) {
        window.ad_debug = a;
    });
    w("yt.www.watch.ads.setCompanion", Aw);
    w("yt.www.watch.ads.showForcedMpu", function (a) {
        var b = Cw(a, 250);
        a = Dw(a);
        Aw(b, a);
    });
    w("yt.www.watch.ads.createGutSlot", uw);
    w("yt.www.watch.ads.handleMoveGutCompanion", function () {
        var a = K("google_companion_ad_div");
        var b = K("yt-gut-content");
        if (b) {
            b.innerHTML = "";
        } else {
            b = document.createElement("div");
            b.id = "yt-gut-content";
        }
        if (a) {
            a.innerHTML = "";
            a.appendChild(b);
        }
        Bw();
    });
    w("yt.www.watch.ads.setGutSlotSizes", function (a, b) {
        if (xw) {
            var c = xw.getSizes();
            Va(c);
            if (b) {
                c.push(yw);
            }
            if (a) {
                c.push(zw);
            }
        }
    });
    w("yt.www.watch.ads.handleSetCompanion", Ew);
    w("yt.www.watch.ads.handleSetCompanionForInstream", Fw);
    w("yt.www.watch.ads.handleSetCompanionForFreewheel", Gw);
    w("yt.www.watch.ads.handleHideCompanion", Aw);
    w("yt.www.watch.ads.handleHideCompanionForInstream", Aw);
    w("yt.www.watch.ads.handleCloseMpuCompanion", Aw);
    w("yt.www.watch.ads.handleSetAfvCompanionVars", Hw);
    w("yt.www.watch.ads.handleShowAfvCompanionAdDiv", Iw);
    w("yt.www.watch.ads.handleHideAfvInstreamCompanionAdDiv", Jw);
    w("yt.www.watch.ads.AD_LOAD_TOPIC", "watchads-adLoad");
    w("yt.www.ads.pyv.pyvWatchAfcWithPpvCallback", function (a) {
        if (jw) {
            var b = v() - jw;
            pf("pyv_watch_server_time", "rttms=" + b.toString(), h);
        }
        lw(a);
        if (a.length > 0) {
            ow();
        }
    });
    w("yt.www.ads.pyv.pyvWatchAfcCallback", lw);
    w("yt.www.ads.pyv.pyvSearchTopAfcCallback", function (a) {
        var b = K("pyv-top-ads");
        if (!a.length || !b) {
            yg("results", m);
        } else {
            pw(a);
            if (K("pyv-afc-ads-template")) {
                qw(a);
                if (b) {
                    yg(b, m);
                }
            }
            yg("results", m);
            kj().tick.resultspostdclk = v();
        }
    });
    w("yt.www.ads.pyv.pyvHomeAfcCallback", function (a) {
        var b = "feed";
        var c = "feed-pyv-container";
        var d = K("medium-shelf-pyv-container");
        var e = K("shelf-pyv-container");
        if (K("feed-pyv-container")) {
            b = "feed";
            c = "feed-pyv-container";
        } else if (d) {
            b = "medium_shelf";
            c = "medium-shelf-pyv-container";
        } else if (e) {
            b = "shelf";
            c = "shelf-pyv-container";
        }
        var f = K(c);
        if (!f || a.length == 0) {
            if (b == "feed" || b == "shelf" || b == "medium_shelf") {
                md(f);
                return;
            }
        }
        kw(b, a[0], f, function () {
            y(hw, function (a) {
                if ((a = document.getElementById(a))) {
                    a.setAttribute("href", iw);
                }
            });
            Aj(f);
            gf(fw);
        });
    });
    w("yt.www.ads.pyv.showPpvOnWatch", mw);
    w("yt.www.ads.pyv.loadPyvIframe", rw);
    (function (a) {
        for (var b = 0, c = arguments.length; b < c; ++b) {
            Qb[arguments[b]] = 1;
        }
    })("pyv_related_box_id");
    w("setCompanion", Ew);
    w("setInstreamCompanion", Fw);
    w("setFreewheelCompanion", Gw);
    w("closeInPageAdIframe", Aw);
    w("hideInstreamCompanion", Aw);
    w("closeMpuCompanion", Aw);
    w("setAfvCompanionVars", Hw);
    w("showAfvCompanionAdDiv", Iw);
    w("hideAfvInstreamCompanionAdDiv", Jw);
    Ug(Wg);
    Ug(ah);
    Ug(mh);
    Ug(th);
    Ug(uh);
    Ug(Eh);
    Ug(Kh);
    Ug(Fh);
    Ug(Oh);
    Ug(li);
    Ug(ri);
    Ug(si);
    Ug(Ei);
    Ug(Qh);
    Ug(Oi);
    Ug(Wi);
    Ug(Hi);
    w("yt.www.watch.player.init", yu);
    w("yt.www.watch.player.dispose", function () {
        window.clearInterval(Lu);
        ng(window, "beforeunload", Uu);
        ng(window, "message", Ju);
        var a = Gr();
        if (a) {
            a.removeReceiverListener("YouTube", Ir);
            Hr(n);
        }
        Vu = p;
        Xu = "";
        Au = {};
        wu = n;
        dc(Mu);
        Mu = [];
    });
    w("yt.www.watch.player.seekTo", Wu);
    w("yt.www.watch.player.play", function () {
        var a = wu;
        if (a) {
            a.playVideo();
        }
    });
    w("yt.www.watch.player.saveResumeOffset", Tu);
    w("yt.www.watch.player.handleEndPreview", function (a) {
        var b = wu;
        if (b && b.stopVideo) {
            b.stopVideo();
        }
        if ((b = K("watch-checkout-offers"))) {
            E("ypc-init-purchase-for-container", b, a);
        }
    });
    w("yt.www.watch.player.openPopup", function (a, b, c) {
        var d = n;
        a = "/tv?v=" + a;
        var e = wu;
        if (e) {
            a += "&vq=" + e.getPlaybackQuality();
            d = Math.round(e.getCurrentTime());
            e.stopVideo();
        }
        if (d && d > 10) {
            a += "&t=" + d;
        }
        Vi(a, {
            width: b,
            height: c,
            resizable: m,
            location: p,
            statusbar: p,
            menubar: p,
            scrollbars: p,
            toolbar: p
        });
    });
    w("yt.tracking.social.onAdvertiserVideoView", function (a) {
        if (a) {
            if (a.ad) {
                var b = a.uid;
                var c = a.aid;
                a = a.agcid;
                var d = z("CONVERSION_CONFIG_DICT");
                if (d && b && c && d.uid == b) {
                    lf(c);
                }
                d = {
                    channel: b,
                    aid: c,
                    origin: "AD_VIEW"
                };
                if ((a = mf(d, "adview", a || "!agcid"))) {
                    gf(a);
                }
                if (c && b) {
                    $e("aid-" + b, d, 604800);
                }
            } else if ((b = a.uid)) {
                c = kf();
                a = jf(b);
                if (!c && !a) {
                    a = n;
                } else {
                    d =
                        c && (!a || c != a.aid)
                            ? {
                                  channel: b,
                                  aid: c,
                                  origin: "SHARE"
                              }
                            : rb(a);
                    if (a && a.origin == "AD_VIEW") {
                        d.saw_ad = m;
                    }
                    a = d;
                }
                if (a) {
                    if (!c && a.aid) {
                        lf(a.aid);
                    }
                    if ((d = mf(a, "view"))) {
                        gf(d);
                    }
                    if (b && c && !a.saw_ad) {
                        $e("aid-" + b, a, 604800);
                    }
                }
            }
        }
    });
    w("checkCurrentVideo", function (a, b, c) {
        var d = z("VIDEO_ID");
        if (
            d &&
            d != a &&
            (a = c
                ? c
                : xe(window.location.href, {
                      v: a,
                      list: b
                  }))
        ) {
            Ui(a);
        }
    });
    w("trackAnnotationsEvent", function (a, b, c) {
        var d = z("ANALYTICS_ANNOTATIONS_TRACKER");
        window._gaq.push(function () {
            d._trackEvent(a, b, c);
        });
    });
    w("yt.www.comments.initForm", zm);
    w("yt.www.masthead.performSearch", function (a, b) {
        var c = K("masthead-search");
        var d = S(b, a) || "";
        if (d == "rentals") {
            c.rental.value = 1;
            c.search_type.value = "";
        } else {
            c.search_type.value = d;
            c.rental.value = 0;
        }
        if (c.search_query.value) {
            c.submit();
        } else {
            var c = b.innerHTML;
            var e = K("search-btn");
            var f = e.innerHTML;
            var k = S(e, a) || "";
            e.innerHTML = c;
            R(e, a, d);
            b.innerHTML = f;
            R(b, a, k);
        }
        return p;
    });
    w("yt.www.masthead.dismissGAPlusMessage", function () {
        var a = Bi("FML", "").split(",");
        var b = new Date();
        var b = Math.round(b.getTime() / 1000);
        var c = "";
        var c = a.length != 2 ? "1," + b : parseInt(a[0], 10) + 1 + "," + b;
        Ai("FML", c, 315360000);
    });
    w("yt.www.masthead.dismissPostLinkingMessage", function () {
        Ci("FML");
    });
    w("yt.www.masthead.dismissCookieAlert", function () {
        pf("GC_OK", h, h);
        Xi.getInstance();
        cj(ej.Nh, m);
        dj();
        X(K("google-cookie-alert"));
        H(document.body, "footer-cookie-alert");
    });
    w("yt.www.masthead.toggleExpandedMasthead", function () {
        var a = K("masthead-expanded");
        xg(a);
        E("masthead-mastfeedr-toggle");
        vg("masthead-expanded-menu", m);
        vg("masthead-expanded-acct-sw-container", p);
        var b = K("yt-masthead-dropdown");
        if (b) {
            Vc(b, "reversed");
        }
        if (!up) {
            H(K("masthead-expanded-container"), "accountswitch");
        }
        if (!S(a, "loaded")) {
            if ((b = K("masthead-expanded-menu-gaia-photo")) && !b.src) {
                b.src = S(b, "src");
            }
            Q("/playlist_bar_ajax", {
                H: {
                    action_get_playlists_masthead: 1,
                    feature: "mhee"
                },
                format: "JSON",
                ne: m,
                B: function (b, d) {
                    K("masthead-expanded-lists-container").innerHTML = d.html;
                    R(a, "loaded", "true");
                    var e = K("yt-masthead-multilogin");
                    if (!S(e, "loaded")) {
                        var f = d.delegate_accounts;
                        if (f) {
                            var k = K("yt-masthead-multilogin-channel-switcher-item");
                            y(f, function (a) {
                                a = id(a);
                                e.insertBefore(a, k);
                            });
                            R(e, "loaded", "true");
                        }
                    }
                }
            });
        }
    });
    w("yt.www.masthead.accountswitch.init", function (a) {
        up = a;
    });
    w("yt.www.masthead.accountswitch.toggle", function () {
        xg("masthead-expanded-acct-sw-container");
        var a = K("masthead-expanded-container");
        var b = K("masthead-expanded-acct-sw-container");
        if (wg(b)) {
            b.style.top = a.offsetTop + "px";
            if (F && Gc("7") && !Gc("8")) {
                b.style.top = a.offsetTop - (b.offsetTop - a.offsetTop) + "px";
            }
            b = K("masthead-expanded-menu-acct-sw-list");
            if (b.offsetHeight < a.offsetHeight) {
                b.style.height = a.offsetHeight - 11 + "px";
            }
            var c = K("masthead-expanded-acct-sw-iframe");
            if (!c) {
                var d = K("masthead-expanded-menu-acct-sw-list");
                var c = ed("iframe", {
                    id: "masthead-expanded-acct-sw-iframe",
                    frameborder: 0,
                    src: 'javascript:""'
                });
                if (d.parentNode) {
                    d.parentNode.insertBefore(c, d);
                }
            }
            c.style.height = b.offsetHeight - 11 + "px";
            if (!up) {
                G(a, "accountswitch");
            }
        } else if (!up) {
            H(a, "accountswitch");
        }
    });
    w("yt.www.masthead.appbar.toggleMenu", function (a, b) {
        if (b) {
            var c = ah.getInstance();
            var d = ch(c, a);
            var c = ih(c, a);
            Bg(c, "position", "fixed");
            Bg(c, "top", d.offsetTop);
            Aj(d);
        }
    });
    w("yt.www.picker.load", function (a) {
        var b = S(a, "picker-key");
        var c = S(a, "picker-position");
        var d = "yt-picker-" + b + "-" + c;
        if ((c = K(d))) {
            a = S(a, "button-menu-id") == d;
            d = S(c, "loaded");
            Lx(c, b, !!a, !!d);
        }
    });
    w("yt.www.picker.displayLang", function () {
        Kx("language");
    });
    w("yt.www.masthead.extended.redirectWithNewParam", function (a, b) {
        var c;
        var d;
        var e;
        c = window.location.href;
        c = c.split("#");
        d = c.length == 2 ? "#" + c[1] : "";
        c = c[0];
        e = c;
        if (e.indexOf("?") != -1) {
            e = (e || "").split("#")[0];
            e = e.split("?", 2);
            e = se(e.length > 1 ? e[1] : e[0]);
        } else {
            e = {};
        }
        e[b] = a;
        e["persist_" + b] = "1";
        c = c.split("?");
        c = c[0];
        Ui(c, e, d);
    });
    w("yt.www.thumbnaildelayload.classifyAndLoadVisibleImages", xj);
    w("yt.www.feedback.start", function (a, b, c, d) {
        try {
            c = (c || "59") + "";
            if (b) {
                tb(vx, b);
            }
            var e = z("SESSION_INDEX");
            try {
                var f = pk();
                if (f && f.pauseVideo) {
                    f.pauseVideo();
                }
                var k = Bq.getInstance();
                vx.flashVersion = k.getVersion().join(".");
                if (f) {
                    vx.playback_id = f.getVideoData().cpn;
                }
            } catch (l) {}
            a = {
                productId: c,
                locale: a,
                abuseLink: "https://support.google.com/youtube/bin/answer.py?answer=140536"
            };
            if (e) {
                a.authuser = e + "";
            }
            if (d) {
                a.bucket = d;
            }
            ix(a, vx);
            return p;
        } catch (r) {
            return m;
        }
    });
    w("yt.www.feedback.startHelp", function (a, b, c, d, e) {
        ix({
            productId: (c || "59") + "",
            flow: "help",
            helpCenterPath: d || "/youtube",
            helpCenterContext: e,
            anchor: a,
            locale: b,
            showHelpCenterLink: m
        });
    });
    w("yt.www.channelcard.config", {
        "card-action": "yt.www.channelcard.show",
        "card-class": "yt-channel-card",
        "card-delay-show": 200,
        "card-delegate-show": m,
        orientation: "vertical",
        position: "topright"
    });
    w("yt.www.channelcard.show", function (a, b) {
        var c;
        var d;
        var e = S(b, "id");
        y(hx, function (a) {
            if (!d && a.g == e) {
                d = a.target;
            }
            if (!c && a.target == b) {
                c = a;
            }
        });
        if (!c) {
            c = new gx(a, 0, d);
            hx.push(c);
        }
        c.show();
    });
    w("yt.www.watch.lists.loadThumbnails", Xj);
    w("yt.www.watch.lists.getState", function () {
        var a = [];
        var b = {};
        var c = -1;
        var d = [];
        var e = K("watch7-playlist-tray");
        if (!e) {
            return n;
        }
        y(e.getElementsByTagName("li"), function (e, k) {
            if (J(e, "playlist-bar-item-playing")) {
                c = k;
            }
            var l = S(e, "video-id");
            var r = S(e, "video-username");
            var A = S(e, "video-title");
            var r = {
                id: l,
                username: r,
                title: A
            };
            var A = S(e, "video-clip-start");
            var I = S(e, "video-clip-end");
            a[k] = l;
            b[l] = r;
            d[k] = {
                start: A,
                end: I
            };
        });
        e = K("watch7-playlist-bar-autoplay-button");
        return {
            autoPlay: lh(ah.getInstance(), e),
            clipRanges: d,
            index: c,
            listTitle: S(K("watch7-playlist-data"), "list-title"),
            videoData: b,
            videoIds: a
        };
    });
    w("yt.sharing.facebooktokenrefresh.finish", function (a) {
        var b = {
            session_token: B("social_connector_ajax"),
            service: "facebook"
        };
        var c;
        for (c in a) {
            if (a.hasOwnProperty(c)) {
                b[c] = a[c];
            }
        }
        Q("/social_connector_ajax", {
            method: "POST",
            format: "JSON",
            H: {
                action_connect_service: 1
            },
            G: b
        });
    });
    w("yt.www.watch.context.loadThumbnails", sq);
    w("yt.www.watch.activity.getTimeSinceActive", Ap);
    w("yt.www.watch.activity.setTimestamp", zp);
    w("yt.www.watch.related.loadMore", function () {
        X("watch-more-related-button");
        W("watch-more-related", "watch-more-related-loading");
        fv(
            lv({
                video_id: z("VIDEO_ID"),
                action_more_related_videos: 1
            }),
            function (a) {
                var b = K("watch-more-related");
                b.innerHTML = a.html;
                Aj(b);
            }
        );
    });
    w("yt.style.show", W);
    w("yt.style.hide", X);
    w("yt.tracking.track", function (a, b, c) {
        pf(a, b, c);
    });
    w("yt.tracking.resolution", qf);
    w("yt.tracking.shareList", function (a, b, c, d, e) {
        rf(
            a,
            {
                list: b,
                v: c
            },
            d,
            e
        );
    });
    w("yt.tracking.shareVideo", sf);
    w("yt.tracking.shareUrl", function (a, b, c, d) {
        rf(
            a,
            {
                url: b
            },
            c,
            d
        );
    });
    w("yt.window.popup", function (a, b) {
        return !Vi(a, b);
    });
    w("yt.www.guide.collections.onCollectionPickerShown", function () {
        var a = qi();
        var b = M("subscription-picker", a);
        M("collection-name-input", b).value = n;
        a = S(b, "collection-id");
        Xm(b);
        fn(b, m);
        var c = M("subscription-picker-list-container", b);
        c.innerHTML = "";
        Q("/subscription_ajax?action_list_subscriptions=1", {
            method: "POST",
            G: {
                session_token: B("subscription_ajax"),
                collection_id: a
            },
            B: function (a, e) {
                Xm(b);
                c.innerHTML = e.response.html_content;
            },
            onError: Zm(b)
        });
    });
    w("ytbin.www.watch.extra.setup", function () {
        Bx();
        D("init", Bx);
        D("dispose", Gx);
        yu();
        D("init", yu);
        var a = z("THUMB_INIT_DELAY_MS");
        if (a > 0 && !z("THUMB_INIT_IN_CORE")) {
            C(function () {
                Bx();
                sj();
            }, a);
        } else if (!z("THUMB_INIT_IN_CORE")) {
            sj();
        }
        D("init", sj);
        D("dispose", wj);
        Xw();
        D("init", Xw);
        D("dispose", ax);
        Am();
        D("init", Am);
        D("dispose", Gm);
        if (z("CREATE_CHANNEL_LIGHTBOX")) {
            kl();
            D("init", kl);
            D("dispose", ll);
        }
        if (z("FEED_PRIVACY_LIGHTBOX_ENABLED")) {
            xk();
            D("init", xk);
            D("dispose", Fk);
        }
        if (z("SHOW_IDENTITY_PROMPT_LIGHTBOX")) {
            hl();
            D("init", hl);
        }
        if (z("SHOW_LINK_GPLUS_LIGHTBOX")) {
            Gl();
            D("init", Gl);
            D("dispose", Dl);
        } else if (z("LINK_GPLUS_LIGHTBOX_ENABLED")) {
            vl();
            D("init", vl);
            D("dispose", Dl);
        }
        jn();
        D("init", jn);
        D("dispose", on);
        if (z("WATCH_LATER_VIDEO_ID_TO_LOAD")) {
            ro();
        }
        Np();
        D("init", Np);
        Px();
        D("init", Px);
        dx();
        D("init", dx);
        Mh();
        D("init", Nh);
        D("dispose", cf);
        D("init", cf);
        xx();
        D("init", xx);
        D("dispose", zx);
        Ax();
        D("init", Ax);
        if (z("SAFETY_MODE_PENDING")) {
            Kx("safetymode");
        }
        if (z("SANDBAR_ENABLED")) {
            Lp();
        }
        if (z("FACEBOOK_TOKEN_REFRESH_ENABLED")) {
            df();
        }
        if (z("RESOLUTION_TRACKING_ENABLED")) {
            qf();
            D("init", qf);
        }
        Jb(z("WATCH_GUIDE_CSS"));
        Xn();
        D("init", function () {
            Xn();
            var a = z("GUIDE_SELECTED_ITEM");
            var c = n;
            var d = M("guide-item-selected", Pm);
            if (d) {
                c = S(d, "channel-id") || "";
            }
            if (c != a) {
                if (c) {
                    H(d, "guide-item-selected");
                }
                if (a && (a = Hn(a))) {
                    G(a, "guide-item-selected");
                }
            }
        });
        D("dispose", jo);
        D("init", zo);
        D("dispose", Co);
        if ((a = z("WATCH_TRANSCRIPT_JS"))) {
            Hb(a, function () {
                t("yt.www.watch.transcript.init")();
            });
        }
        if ((a = z("WATCH_LIVECOMMENTS_JS"))) {
            Hb(a, function () {
                t("yt.www.watch.livecomments.init")();
            });
        }
        if ((a = z("CACTUS_JS"))) {
            Hb(a, function () {
                t("yt.www.comments.cactus.init")();
            });
        }
        if ((a = z("WATCH_EDIT_JS"))) {
            Hb(a, function () {
                t("yt.www.watch.edit.init")();
            });
        }
        if ((a = z("RADIO_JS"))) {
            Hb(a, function () {
                t("yt.www.radio.init")();
            });
        }
        D("init", Mp);
        Mp();
        if ((a = z("WATCH_EDITOR_JS"))) {
            Hb(a, function () {
                t("ytbin.www.watch.editor.init")();
            });
        }
        if ((a = z("WATCH_LIVESTREAMING_JS"))) {
            Hb(a, function () {
                t("yt.www.livestreaming.watchpage.init")();
            });
        }
        if ((a = z("DYNAMIC_MESSAGE_JS"))) {
            Hb(a, function () {
                t("ytbin.www.watch.dynamicmessages.init")();
            });
        }
        if ((a = z("WATCH_REFRESH_TIMEOUT"))) {
            C(function () {
                window.location.reload(m);
            }, a);
        }
        if ((a = z("CHANNEL_SUBSCRIPTION_PROMO_CSS"))) {
            Jb(a);
        }
        if ((a = z("CHANNEL_SUBSCRIPTION_PROMO_JS"))) {
            Hb(a, function () {
                t("ytbin.www.onboarding.channelsubscriptionpromo.init")();
            });
        }
        if ((a = z("MIXED_CREDENTIALS_PROMO_JS"))) {
            Hb(a, function () {
                t("ytbin.www.account.mixedcredentialspromo.init")();
            });
        }
        if ((a = z("COMMENT_MODERATORS_CSS"))) {
            Jb(a);
        }
        if ((a = z("COMMENT_MODERATORS_JS"))) {
            Hb(a, function () {
                t("ytbin.www.commentmoderators.init")();
            });
        }
        if (z("YOODLE_IS_ANIMATED")) {
            new to(z("YOODLE_ANIMATION_FRAMES"), z("YOODLE_ANIMATION_DURATION"), z("YOODLE_ANIMATION_DELAY"));
        }
    });
})();
