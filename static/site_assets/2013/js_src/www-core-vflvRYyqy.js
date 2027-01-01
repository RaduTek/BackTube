(function () {
    function g(a) {
        throw a;
    }
    var h = undefined;
    var l = true;
    var n = null;
    var p = false;
    var r;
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
            if (a.Hb) {
                return a.Hb;
            } else {
                return (a.Hb = new a());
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
    function u(a) {
        return typeof a == "string";
    }
    function ha(a) {
        return typeof a == "number";
    }
    function ia(a) {
        return da(a) == "function";
    }
    function ja(a) {
        var b = typeof a;
        return (b == "object" && a != n) || b == "function";
    }
    function ka(a) {
        return a[la] || (a[la] = ++ma);
    }
    var la = "closure_uid_" + ((Math.random() * 1000000000) >>> 0);
    var ma = 0;
    function na(a, b, c) {
        return a.call.apply(a.bind, arguments);
    }
    function oa(a, b, c) {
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
    function v(a, b, c) {
        v = Function.prototype.bind && Function.prototype.bind.toString().indexOf("native code") != -1 ? na : oa;
        return v.apply(n, arguments);
    }
    function pa(a, b) {
        var c = Array.prototype.slice.call(arguments, 1);
        return function () {
            var b = Array.prototype.slice.call(arguments);
            b.unshift.apply(b, c);
            return a.apply(this, b);
        };
    }
    var w =
        Date.now ||
        function () {
            return +new Date();
        };
    function x(a, b) {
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
    function y(a, b) {
        function c() {}
        c.prototype = b.prototype;
        a.V = b.prototype;
        a.prototype = new c();
    }
    Function.prototype.bind =
        Function.prototype.bind ||
        function (a, b) {
            if (arguments.length > 1) {
                var c = Array.prototype.slice.call(arguments, 1);
                c.unshift(this, a);
                return v.apply(n, c);
            }
            return v(this, a);
        };
    var qa = window;
    var ra = document;
    var sa = qa.location;
    function ta() {}
    var ua = /\[native code\]/;
    function va(a, b, c) {
        return (a[b] = a[b] || c);
    }
    function wa(a) {
        for (var b = 0; b < this.length; b++) {
            if (this[b] === a) {
                return b;
            }
        }
        return -1;
    }
    function xa(a) {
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
    function ya() {
        var a;
        if ((a = Object.create) && ua.test(a)) {
            a = a(n);
        } else {
            a = {};
            for (var b in a) {
                a[b] = h;
            }
        }
        return a;
    }
    var za = va(qa, "gapi", {});
    var Aa;
    Aa = va(qa, "___jsl", ya());
    va(Aa, "I", 0);
    va(Aa, "hel", 10);
    function Ba() {
        var a = sa.href;
        var b;
        if (Aa.dpo) {
            b = Aa.h;
        } else {
            b = Aa.h;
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
    function Ca(a) {
        var b = va(Aa, "PQ", []);
        Aa.PQ = [];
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
    function Da(a) {
        return va(va(Aa, "H", ya()), a, ya());
    }
    var Ea = va(Aa, "perf", ya());
    va(Ea, "g", ya());
    var Fa = va(Ea, "i", ya());
    va(Ea, "r", []);
    ya();
    ya();
    function Ga(a, b, c) {
        if (b && b.length > 0) {
            b = Ha(b);
            if (c && c.length > 0) {
                b += "___" + Ha(c);
            }
            if (b.length > 28) {
                b = b.substr(0, 28) + (b.length - 28);
            }
            c = b;
            b = va(Fa, "_p", ya());
            va(b, c, ya())[a] = new Date().getTime();
            b = Ea.r;
            if (typeof b === "function") {
                b(a, "_p", c);
            } else {
                b.push([a, "_p", c]);
            }
        }
    }
    function Ha(a) {
        return a.join("__").replace(/\./g, "_").replace(/\-/g, "_").replace(/\,/g, "_");
    }
    var Ia = ya();
    var Ja = [];
    function La(a) {
        g(Error("Bad hint" + (a ? ": " + a : "")));
    }
    Ja.push([
        "jsl",
        function (a) {
            for (var b in a) {
                if (Object.prototype.hasOwnProperty.call(a, b)) {
                    var c = a[b];
                    if (typeof c == "object") {
                        Aa[b] = va(Aa, b, []).concat(c);
                    } else {
                        va(Aa, b, c);
                    }
                }
            }
            if ((b = a.u)) {
                a = va(Aa, "us", []);
                a.push(b);
                if ((b = /^https:(.*)$/.exec(b))) {
                    a.push("http:" + b[1]);
                }
            }
        }
    ]);
    var Ma = /^(\/[a-zA-Z0-9_\-]+)+$/;
    var Na = /^[a-zA-Z0-9\-_\.!]+$/;
    var Oa = /^gapi\.loaded_[0-9]+$/;
    var Pa = /^[a-zA-Z0-9,._-]+$/;
    function Qa(a, b, c, d) {
        var e = a.split(";");
        var f = Ia[e.shift()];
        var k = n;
        if (f) {
            k = f(e, b, c, d);
        }
        if (!(b = !k)) {
            b = k;
            c = b.match(Ra);
            d = b.match(Ta);
            b = !d || d.length !== 1 || !Ua.test(b) || !c || c.length !== 1;
        }
        if (b) {
            La(a);
        }
        return k;
    }
    function Va(a, b, c, d) {
        function e(a) {
            return encodeURIComponent(a).replace(/%2C/g, ",");
        }
        a = Wa(a);
        if (!Oa.test(c)) {
            La("invalid_callback");
        }
        b = Xa(b);
        d = d && d.length ? Xa(d) : n;
        return [
            encodeURIComponent(a.Ui).replace(/%2C/g, ",").replace(/%2F/g, "/"),
            "/k=",
            e(a.version),
            "/m=",
            e(b),
            d ? "/exm=" + e(d) : "",
            "/rt=j/sv=1/d=1/ed=1",
            a.Hf ? "/am=" + e(a.Hf) : "",
            a.If ? "/rs=" + e(a.If) : "",
            "/cb=",
            e(c)
        ].join("");
    }
    function Wa(a) {
        if (a.charAt(0) !== "/") {
            La("relative path");
        }
        for (var b = a.substring(1).split("/"), c = []; b.length;) {
            a = b.shift();
            if (!a.length || a.indexOf(".") == 0) {
                La("empty/relative directory");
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
            var m = decodeURIComponent(f[1]);
            if (f.length == 2 && !!k && !!m) {
                a[k] = a[k] || m;
            }
        }
        b = "/" + c.join("/");
        if (!Ma.test(b)) {
            La("invalid_prefix");
        }
        c = Ya(a, "k", l);
        d = Ya(a, "am");
        a = Ya(a, "rs");
        return {
            Ui: b,
            version: c,
            Hf: d,
            If: a
        };
    }
    function Xa(a) {
        var b = [];
        for (var c = 0, d = a.length; c < d; ++c) {
            var e = a[c].replace(/\./g, "_").replace(/-/g, "_");
            if (Pa.test(e)) {
                b.push(e);
            }
        }
        return b.join(",");
    }
    function Ya(a, b, c) {
        a = a[b];
        if (!a && c) {
            La("missing: " + b);
        }
        if (a) {
            if (Na.test(a)) {
                return a;
            }
            La("invalid: " + b);
        }
        return n;
    }
    var Ua = /^https?:\/\/[a-z0-9_.-]+\.google\.com(:\d+)?\/[a-zA-Z0-9_.,!=\-\/]+$/;
    var Ta = /\/cb=/g;
    var Ra = /\/\//g;
    function Za() {
        var a = Ba();
        if (!a) {
            g(Error("Bad hint"));
        }
        return a;
    }
    Ia.m = function (a, b, c, d) {
        if (!(a = a[0])) {
            La("missing_hint");
        }
        return "https://apis.google.com" + Va(a, b, c, d);
    };
    var $a = decodeURI("%73cript");
    function ab(a, b) {
        var c = [];
        for (var d = 0; d < a.length; ++d) {
            var e = a[d];
            if (e && wa.call(b, e) < 0) {
                c.push(e);
            }
        }
        return c;
    }
    function bb(a) {
        if (ra.readyState != "loading") {
            cb(a);
        } else {
            ra.write("<" + $a + ' src="' + encodeURI(a) + '"></' + $a + ">");
        }
    }
    function cb(a) {
        var b = ra.createElement($a);
        b.setAttribute("src", a);
        b.async = "true";
        if ((a = ra.getElementsByTagName($a)[0])) {
            a.parentNode.insertBefore(b, a);
        } else {
            (ra.head || ra.body || ra.documentElement).appendChild(b);
        }
    }
    function db(a, b) {
        var c = b && b._c;
        if (c) {
            for (var d = 0; d < Ja.length; d++) {
                var e = Ja[d][0];
                var f = Ja[d][1];
                if (f && Object.prototype.hasOwnProperty.call(c, e)) {
                    f(c[e], a, b);
                }
            }
        }
    }
    function fb(a, b) {
        gb(function () {
            var c;
            c = b === Ba() ? va(za, "_", ya()) : ya();
            c = va(Da(b), "_", c);
            a(c);
        });
    }
    function hb(a, b) {
        var c = b || {};
        if (typeof b == "function") {
            c = {};
            c.callback = b;
        }
        db(a, c);
        var d = a ? a.split(":") : [];
        var e = c.h || Za();
        var f = va(Aa, "ah", ya());
        if (!f["::"] || !d.length) {
            ib(d || [], c, e);
        } else {
            var k = [];
            for (var m = n; (m = d.shift());) {
                var q = m.split(".");
                var q = f[m] || f[(q[1] && "ns:" + q[0]) || ""] || e;
                var B = (k.length && k[k.length - 1]) || n;
                var I = B;
                if (!B || B.hint != q) {
                    I = {
                        hint: q,
                        Tf: []
                    };
                    k.push(I);
                }
                I.Tf.push(m);
            }
            var M = k.length;
            if (M > 1) {
                var O = c.callback;
                if (O) {
                    c.callback = function () {
                        if (--M == 0) {
                            O();
                        }
                    };
                }
            }
            while ((d = k.shift())) {
                ib(d.Tf, c, d.hint);
            }
        }
    }
    function ib(a, b, c) {
        function d(a, b) {
            if (B) {
                return 0;
            }
            qa.clearTimeout(q);
            M.push.apply(M, $);
            var d = ((za || {}).config || {}).update;
            if (d) {
                d(f);
            } else if (f) {
                va(Aa, "cu", []).push(f);
            }
            if (b) {
                Ga("me0", a, O);
                try {
                    fb(b, c);
                } finally {
                    Ga("me1", a, O);
                }
            }
            return 1;
        }
        a = xa(a) || [];
        var e = b.callback;
        var f = b.config;
        var k = b.timeout;
        var m = b.ontimeout;
        var q = n;
        var B = p;
        if ((k && !m) || (!k && m)) {
            g("Timeout requires both the timeout parameter and ontimeout parameter to be set");
        }
        var I = va(Da(c), "r", []).sort();
        var M = va(Da(c), "L", []).sort();
        var O = [].concat(I);
        if (k > 0) {
            q = qa.setTimeout(function () {
                B = l;
                m();
            }, k);
        }
        var $ = ab(a, M);
        if ($.length) {
            var $ = ab(a, I);
            var Sa = va(Aa, "CP", []);
            var eb = Sa.length;
            Sa[eb] = function (a) {
                function b() {
                    var a = Sa[eb + 1];
                    if (a) {
                        a();
                    }
                }
                function c(b) {
                    Sa[eb] = n;
                    if (d($, a)) {
                        Ca(function () {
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
                Ga("ml1", $, O);
                if (eb > 0 && Sa[eb - 1]) {
                    Sa[eb] = function () {
                        c(b);
                    };
                } else {
                    c(b);
                }
            };
            if ($.length) {
                var Ka = "loaded_" + Aa.I++;
                za[Ka] = function (a) {
                    Sa[eb](a);
                    za[Ka] = n;
                };
                a = Qa(c, $, "gapi." + Ka, I);
                I.push.apply(I, $);
                Ga("ml0", $, O);
                if (b.sync || qa.___gapisync) {
                    bb(a);
                } else {
                    cb(a);
                }
            } else {
                Sa[eb](ta);
            }
        } else if (d($) && e) {
            e();
        }
    }
    function gb(a) {
        if (Aa.hee && Aa.hel > 0) {
            try {
                return a();
            } catch (b) {
                Aa.hel--;
                hb("debug_error", function () {
                    window.___jsl.hefn(b);
                });
            }
        } else {
            return a();
        }
    }
    za.load = function (a, b) {
        return gb(function () {
            return hb(a, b);
        });
    };
    function jb(a, b) {
        for (var c = 1; c < arguments.length; c++) {
            var d = String(arguments[c]).replace(/\$/g, "$$$$");
            a = a.replace(/\%s/, d);
        }
        return a;
    }
    function kb(a) {
        return /^[\s\xa0]*$/.test(a);
    }
    function lb(a, b) {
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
    function mb(a) {
        return encodeURIComponent(String(a));
    }
    function nb(a) {
        return decodeURIComponent(a.replace(/\+/g, " "));
    }
    function ob(a) {
        if (!pb.test(a)) {
            return a;
        }
        if (a.indexOf("&") != -1) {
            a = a.replace(qb, "&amp;");
        }
        if (a.indexOf("<") != -1) {
            a = a.replace(rb, "&lt;");
        }
        if (a.indexOf(">") != -1) {
            a = a.replace(sb, "&gt;");
        }
        if (a.indexOf('"') != -1) {
            a = a.replace(tb, "&quot;");
        }
        return a;
    }
    var qb = /&/g;
    var rb = /</g;
    var sb = />/g;
    var tb = /\"/g;
    var pb = /[&<>\"]/;
    function ub(a) {
        if (a.indexOf("&") != -1) {
            if ("document" in s) {
                return vb(a);
            } else {
                return wb(a);
            }
        } else {
            return a;
        }
    }
    function vb(a) {
        var b = {
            "&amp;": "&",
            "&lt;": "<",
            "&gt;": ">",
            "&quot;": '"'
        };
        var c = document.createElement("div");
        return a.replace(xb, function (a, e) {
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
    function wb(a) {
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
    var xb = /&([^;\s<&]+);?/g;
    function yb(a) {
        a = ea(h) ? a.toFixed(h) : String(a);
        var b = a.indexOf(".");
        if (b == -1) {
            b = a.length;
        }
        b = Math.max(0, 2 - b);
        return Array(b + 1).join("0") + a;
    }
    function zb(a, b) {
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
            var m = d[k] || "";
            var q = e[k] || "";
            var B = RegExp("(\\d*)(\\D*)", "g");
            var I = RegExp("(\\d*)(\\D*)", "g");
            do {
                var M = B.exec(m) || ["", "", ""];
                var O = I.exec(q) || ["", "", ""];
                if (M[0].length == 0 && O[0].length == 0) {
                    break;
                }
                c =
                    ((M[1].length == 0 ? 0 : parseInt(M[1], 10)) < (O[1].length == 0 ? 0 : parseInt(O[1], 10))
                        ? -1
                        : (M[1].length == 0 ? 0 : parseInt(M[1], 10)) > (O[1].length == 0 ? 0 : parseInt(O[1], 10))
                          ? 1
                          : 0) ||
                    ((M[2].length == 0) < (O[2].length == 0) ? -1 : (M[2].length == 0) > (O[2].length == 0) ? 1 : 0) ||
                    (M[2] < O[2] ? -1 : M[2] > O[2] ? 1 : 0);
            } while (c == 0);
        }
        return c;
    }
    function Ab(a) {
        return String(a).replace(/\-([a-z])/g, function (a, c) {
            return c.toUpperCase();
        });
    }
    function Bb(a) {
        var b = u(h) ? "undefined".replace(/([-()\[\]{}+?*.$\^|,:#<!\\])/g, "\\$1").replace(/\x08/g, "\\x08") : "\\s";
        return a.replace(RegExp("(^" + (b ? "|[" + b + "]+" : "") + ")([a-z])", "g"), function (a, b, e) {
            return b + e.toUpperCase();
        });
    }
    var Cb = Array.prototype;
    var Db = Cb.indexOf
        ? function (a, b, c) {
              return Cb.indexOf.call(a, b, c);
          }
        : function (a, b, c) {
              c = c == n ? 0 : c < 0 ? Math.max(0, a.length + c) : c;
              if (u(a)) {
                  if (!u(b) || b.length != 1) {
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
    var z = Cb.forEach
        ? function (a, b, c) {
              Cb.forEach.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = u(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e) {
                      b.call(c, e[f], f, a);
                  }
              }
          };
    var Eb = Cb.filter
        ? function (a, b, c) {
              return Cb.filter.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = [], f = 0, k = u(a) ? a.split("") : a, m = 0; m < d; m++) {
                  if (m in k) {
                      var q = k[m];
                      if (b.call(c, q, m, a)) {
                          e[f++] = q;
                      }
                  }
              }
              return e;
          };
    var Fb = Cb.map
        ? function (a, b, c) {
              return Cb.map.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = Array(d), f = u(a) ? a.split("") : a, k = 0; k < d; k++) {
                  if (k in f) {
                      e[k] = b.call(c, f[k], k, a);
                  }
              }
              return e;
          };
    var Gb = Cb.some
        ? function (a, b, c) {
              return Cb.some.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = u(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e && b.call(c, e[f], f, a)) {
                      return l;
                  }
              }
              return p;
          };
    var Hb = Cb.every
        ? function (a, b, c) {
              return Cb.every.call(a, b, c);
          }
        : function (a, b, c) {
              for (var d = a.length, e = u(a) ? a.split("") : a, f = 0; f < d; f++) {
                  if (f in e && !b.call(c, e[f], f, a)) {
                      return p;
                  }
              }
              return l;
          };
    function Ib(a, b) {
        var c = Jb(a, b, h);
        if (c < 0) {
            return n;
        } else if (u(a)) {
            return a.charAt(c);
        } else {
            return a[c];
        }
    }
    function Jb(a, b, c) {
        for (var d = a.length, e = u(a) ? a.split("") : a, f = 0; f < d; f++) {
            if (f in e && b.call(c, e[f], f, a)) {
                return f;
            }
        }
        return -1;
    }
    function Kb(a, b) {
        var c;
        t: {
            c = u(a) ? a.split("") : a;
            for (var d = a.length - 1; d >= 0; d--) {
                if (d in c && b.call(h, c[d], d, a)) {
                    c = d;
                    break t;
                }
            }
            c = -1;
        }
        if (c < 0) {
            return n;
        } else if (u(a)) {
            return a.charAt(c);
        } else {
            return a[c];
        }
    }
    function Lb(a, b) {
        return Db(a, b) >= 0;
    }
    function Mb(a) {
        if (!fa(a)) {
            for (var b = a.length - 1; b >= 0; b--) {
                delete a[b];
            }
        }
        a.length = 0;
    }
    function Nb(a, b) {
        if (!Lb(a, b)) {
            a.push(b);
        }
    }
    function Ob(a, b) {
        var c = Db(a, b);
        var d;
        if ((d = c >= 0)) {
            Cb.splice.call(a, c, 1);
        }
        return d;
    }
    function Pb(a, b) {
        var c = Jb(a, b, h);
        if (c >= 0) {
            Cb.splice.call(a, c, 1);
        }
    }
    function Qb(a) {
        return Cb.concat.apply(Cb, arguments);
    }
    function Rb(a) {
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
    function Sb(a, b) {
        for (var c = 1; c < arguments.length; c++) {
            var d = arguments[c];
            var e;
            if (fa(d) || ((e = ga(d)) && Object.prototype.hasOwnProperty.call(d, "callee"))) {
                a.push.apply(a, d);
            } else if (e) {
                var f = a.length;
                for (var k = d.length, m = 0; m < k; m++) {
                    a[f + m] = d[m];
                }
            } else {
                a.push(d);
            }
        }
    }
    function Tb(a, b, c, d) {
        return Cb.splice.apply(a, Ub(arguments, 1));
    }
    function Ub(a, b, c) {
        if (arguments.length <= 2) {
            return Cb.slice.call(a, b);
        } else {
            return Cb.slice.call(a, b, c);
        }
    }
    function Vb(a, b, c) {
        if (!ga(a) || !ga(b) || a.length != b.length) {
            return p;
        }
        var d = a.length;
        c = c || Wb;
        for (var e = 0; e < d; e++) {
            if (!c(a[e], b[e])) {
                return p;
            }
        }
        return l;
    }
    function Wb(a, b) {
        return a === b;
    }
    var Xb;
    function Yb(a) {
        a = a.className;
        return (u(a) && a.match(/\S+/g)) || [];
    }
    function A(a, b) {
        var c = Yb(a);
        var d = Ub(arguments, 1);
        var e = c.length + d.length;
        Zb(c, d);
        a.className = c.join(" ");
        return c.length == e;
    }
    function C(a, b) {
        var c = Yb(a);
        var d = Ub(arguments, 1);
        var e = $b(c, d);
        a.className = e.join(" ");
        return e.length == c.length - d.length;
    }
    function Zb(a, b) {
        for (var c = 0; c < b.length; c++) {
            if (!Lb(a, b[c])) {
                a.push(b[c]);
            }
        }
    }
    function $b(a, b) {
        return Eb(a, function (a) {
            return !Lb(b, a);
        });
    }
    function ac(a, b, c) {
        for (var d = Yb(a), e = p, f = 0; f < d.length; f++) {
            if (d[f] == b) {
                Tb(d, f--, 1);
                e = l;
            }
        }
        if (e) {
            d.push(c);
            a.className = d.join(" ");
        }
    }
    function bc(a, b, c) {
        var d = Yb(a);
        if (u(b)) {
            Ob(d, b);
        } else if (fa(b)) {
            d = $b(d, b);
        }
        if (u(c) && !Lb(d, c)) {
            d.push(c);
        } else if (fa(c)) {
            Zb(d, c);
        }
        a.className = d.join(" ");
    }
    function D(a, b) {
        return Lb(Yb(a), b);
    }
    function cc(a, b, c) {
        if (c) {
            A(a, b);
        } else {
            C(a, b);
        }
    }
    function dc(a, b) {
        var c = !D(a, b);
        cc(a, b, c);
        return c;
    }
    function ec(a, b) {
        this.x = ea(a) ? a : 0;
        this.y = ea(b) ? b : 0;
    }
    r = ec.prototype;
    r.Q = function () {
        return new ec(this.x, this.y);
    };
    function fc(a, b) {
        return new ec(a.x - b.x, a.y - b.y);
    }
    r.ceil = function () {
        this.x = Math.ceil(this.x);
        this.y = Math.ceil(this.y);
        return this;
    };
    r.floor = function () {
        this.x = Math.floor(this.x);
        this.y = Math.floor(this.y);
        return this;
    };
    r.round = function () {
        this.x = Math.round(this.x);
        this.y = Math.round(this.y);
        return this;
    };
    r.scale = function (a, b) {
        var c = ha(b) ? b : a;
        this.x *= a;
        this.y *= c;
        return this;
    };
    function gc(a, b) {
        this.width = a;
        this.height = b;
    }
    r = gc.prototype;
    r.Q = function () {
        return new gc(this.width, this.height);
    };
    r.ceil = function () {
        this.width = Math.ceil(this.width);
        this.height = Math.ceil(this.height);
        return this;
    };
    r.floor = function () {
        this.width = Math.floor(this.width);
        this.height = Math.floor(this.height);
        return this;
    };
    r.round = function () {
        this.width = Math.round(this.width);
        this.height = Math.round(this.height);
        return this;
    };
    r.scale = function (a, b) {
        var c = ha(b) ? b : a;
        this.width *= a;
        this.height *= c;
        return this;
    };
    function hc(a, b) {
        for (var c in a) {
            b.call(h, a[c], c, a);
        }
    }
    function ic(a) {
        for (var b in a) {
            return a[b];
        }
    }
    function jc(a) {
        var b = [];
        var c = 0;
        var d;
        for (d in a) {
            b[c++] = a[d];
        }
        return b;
    }
    function kc(a) {
        var b = [];
        var c = 0;
        var d;
        for (d in a) {
            b[c++] = d;
        }
        return b;
    }
    function lc(a, b, c) {
        for (var d in a) {
            if (b.call(c, a[d], d, a)) {
                return d;
            }
        }
    }
    function mc(a, b) {
        var c = lc(a, b, h);
        return c && a[c];
    }
    function nc(a) {
        for (var b in a) {
            return p;
        }
        return l;
    }
    function oc(a) {
        var b = {};
        var c;
        for (c in a) {
            b[c] = a[c];
        }
        return b;
    }
    var pc = "constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");
    function qc(a, b) {
        var c;
        var d;
        for (var e = 1; e < arguments.length; e++) {
            d = arguments[e];
            for (c in d) {
                a[c] = d[c];
            }
            for (var f = 0; f < pc.length; f++) {
                c = pc[f];
                if (Object.prototype.hasOwnProperty.call(d, c)) {
                    a[c] = d[c];
                }
            }
        }
    }
    var rc;
    var sc;
    var tc;
    var uc;
    var vc;
    var wc;
    function xc() {
        if (s.navigator) {
            return s.navigator.userAgent;
        } else {
            return n;
        }
    }
    function yc() {
        return s.navigator;
    }
    uc = tc = sc = rc = p;
    var zc;
    if ((zc = xc())) {
        var Ac = yc();
        rc = zc.indexOf("Opera") == 0;
        sc = !rc && zc.indexOf("MSIE") != -1;
        tc = !rc && zc.indexOf("WebKit") != -1;
        uc = !rc && !tc && Ac.product == "Gecko";
    }
    var Bc = rc;
    var E = sc;
    var Cc = uc;
    var Dc = tc;
    var Ec = yc();
    var Fc = (Ec && Ec.platform) || "";
    vc = Fc.indexOf("Mac") != -1;
    wc = Fc.indexOf("Win") != -1;
    var Gc = !!yc() && (yc().appVersion || "").indexOf("X11") != -1;
    function Hc() {
        var a = s.document;
        if (a) {
            return a.documentMode;
        } else {
            return h;
        }
    }
    var Ic;
    t: {
        var Jc = "";
        var Kc;
        if (Bc && s.opera) {
            var Lc = s.opera.version;
            var Jc = typeof Lc == "function" ? Lc() : Lc;
        } else {
            if (Cc) {
                Kc = /rv\:([^\);]+)(\)|;)/;
            } else if (E) {
                Kc = /MSIE\s+([^\);]+)(\)|;)/;
            } else if (Dc) {
                Kc = /WebKit\/(\S+)/;
            }
            if (Kc) {
                var Mc = Kc.exec(xc());
                var Jc = Mc ? Mc[1] : "";
            }
        }
        if (E) {
            var Nc = Hc();
            if (Nc > parseFloat(Jc)) {
                Ic = String(Nc);
                break t;
            }
        }
        Ic = Jc;
    }
    var Oc = Ic;
    var Pc = {};
    function Qc(a) {
        return Pc[a] || (Pc[a] = zb(Oc, a) >= 0);
    }
    function Rc(a) {
        return E && Sc >= a;
    }
    var Tc = s.document;
    var Sc = !Tc || !E ? h : Hc() || (Tc.compatMode == "CSS1Compat" ? parseInt(Oc, 10) : 5);
    var Uc = !E || Rc(9);
    var Vc = (!Cc && !E) || (E && Rc(9)) || (Cc && Qc("1.9.1"));
    var Wc = E && !Qc("9");
    var Xc = E || Bc || Dc;
    function Yc(a) {
        if (a) {
            return new Zc($c(a));
        } else {
            return Xb || (Xb = new Zc());
        }
    }
    function F(a) {
        if (u(a)) {
            return document.getElementById(a);
        } else {
            return a;
        }
    }
    function G(a, b) {
        var c = b || document;
        if (c.querySelectorAll && c.querySelector) {
            return c.querySelectorAll("." + a);
        } else if (c.getElementsByClassName) {
            return c.getElementsByClassName(a);
        } else {
            return ad("*", a, b);
        }
    }
    function H(a, b) {
        var c = b || document;
        var d = n;
        return (d = c.querySelectorAll && c.querySelector ? c.querySelector("." + a) : G(a, b)[0]) || n;
    }
    function ad(a, b, c) {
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
                if (typeof a.split == "function" && Lb(a.split(/\s+/), b)) {
                    d[e++] = k;
                }
            }
            d.length = e;
            return d;
        }
        return c;
    }
    function bd(a, b) {
        hc(b, function (b, d) {
            if (d == "style") {
                a.style.cssText = b;
            } else if (d == "class") {
                a.className = b;
            } else if (d == "for") {
                a.htmlFor = b;
            } else if (d in cd) {
                a.setAttribute(cd[d], b);
            } else if (d.lastIndexOf("aria-", 0) == 0 || d.lastIndexOf("data-", 0) == 0) {
                a.setAttribute(d, b);
            } else {
                a[d] = b;
            }
        });
    }
    var cd = {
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
    function dd(a) {
        a = a.document;
        a = ed(a) ? a.documentElement : a.body;
        return new gc(a.clientWidth, a.clientHeight);
    }
    function fd(a) {
        var b = !Dc && ed(a) ? a.documentElement : a.body;
        a = a.parentWindow || a.defaultView;
        if (E && Qc("10") && a.pageYOffset != b.scrollTop) {
            return new ec(b.scrollLeft, b.scrollTop);
        } else {
            return new ec(a.pageXOffset || b.scrollLeft, a.pageYOffset || b.scrollTop);
        }
    }
    function gd(a, b, c) {
        return hd(document, arguments);
    }
    function hd(a, b) {
        var c = b[0];
        var d = b[1];
        if (!Uc && d && (d.name || d.type)) {
            c = ["<", c];
            if (d.name) {
                c.push(' name="', ob(d.name), '"');
            }
            if (d.type) {
                c.push(' type="', ob(d.type), '"');
                var e = {};
                qc(e, d);
                delete e.type;
                d = e;
            }
            c.push(">");
            c = c.join("");
        }
        c = a.createElement(c);
        if (d) {
            if (u(d)) {
                c.className = d;
            } else if (fa(d)) {
                A.apply(n, [c].concat(d));
            } else {
                bd(c, d);
            }
        }
        if (b.length > 2) {
            id(a, c, b, 2);
        }
        return c;
    }
    function id(a, b, c, d) {
        function e(c) {
            if (c) {
                b.appendChild(u(c) ? a.createTextNode(c) : c);
            }
        }
        for (; d < c.length; d++) {
            var f = c[d];
            if (ga(f) && (!ja(f) || !(f.nodeType > 0))) {
                z(jd(f) ? Rb(f) : f, e);
            } else {
                e(f);
            }
        }
    }
    function kd(a) {
        var b = document;
        var c = b.createElement("div");
        if (E) {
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
    function ed(a) {
        return a.compatMode == "CSS1Compat";
    }
    function ld(a, b) {
        id($c(a), a, arguments, 1);
    }
    function md(a) {
        for (var b; (b = a.firstChild);) {
            a.removeChild(b);
        }
    }
    function nd(a, b) {
        if (b.parentNode) {
            b.parentNode.insertBefore(a, b);
        }
    }
    function od(a, b) {
        if (b.parentNode) {
            b.parentNode.insertBefore(a, b.nextSibling);
        }
    }
    function pd(a, b) {
        a.insertBefore(b, a.childNodes[0] || n);
    }
    function qd(a) {
        if (a && a.parentNode) {
            return a.parentNode.removeChild(a);
        } else {
            return n;
        }
    }
    function rd(a) {
        if (Vc && a.children != h) {
            return a.children;
        } else {
            return Eb(a.childNodes, function (a) {
                return a.nodeType == 1;
            });
        }
    }
    function sd(a) {
        if (a.firstElementChild != h) {
            return a.firstElementChild;
        } else {
            return td(a.firstChild, l);
        }
    }
    function td(a, b) {
        while (a && a.nodeType != 1) {
            a = b ? a.nextSibling : a.previousSibling;
        }
        return a;
    }
    function ud(a) {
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
    function vd(a) {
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
    function wd(a, b) {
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
    function $c(a) {
        if (a.nodeType == 9) {
            return a;
        } else {
            return a.ownerDocument || a.document;
        }
    }
    function xd(a, b) {
        if ("textContent" in a) {
            a.textContent = b;
        } else if (a.firstChild && a.firstChild.nodeType == 3) {
            while (a.lastChild != a.firstChild) {
                a.removeChild(a.lastChild);
            }
            a.firstChild.data = b;
        } else {
            md(a);
            a.appendChild($c(a).createTextNode(String(b)));
        }
    }
    function yd(a, b) {
        var c = [];
        if (zd(a, b, c, l)) {
            return c[0];
        } else {
            return h;
        }
    }
    function zd(a, b, c, d) {
        if (a != n) {
            for (a = a.firstChild; a;) {
                if ((b(a) && (c.push(a), d)) || zd(a, b, c, d)) {
                    return l;
                }
                a = a.nextSibling;
            }
        }
        return p;
    }
    var Ad = {
        SCRIPT: 1,
        STYLE: 1,
        HEAD: 1,
        IFRAME: 1,
        OBJECT: 1
    };
    var Bd = {
        IMG: " ",
        BR: "\n"
    };
    function Cd(a) {
        if (Wc && "innerText" in a) {
            a = a.innerText.replace(/(\r\n|\r|\n)/g, "\n");
        } else {
            var b = [];
            Dd(a, b, l);
            a = b.join("");
        }
        a = a.replace(/ \xAD /g, " ").replace(/\xAD/g, "");
        a = a.replace(/\u200B/g, "");
        if (!Wc) {
            a = a.replace(/ +/g, " ");
        }
        if (a != " ") {
            a = a.replace(/^\s*/, "");
        }
        return a;
    }
    function Dd(a, b, c) {
        if (!(a.nodeName in Ad)) {
            if (a.nodeType == 3) {
                if (c) {
                    b.push(String(a.nodeValue).replace(/(\r\n|\r|\n)/g, ""));
                } else {
                    b.push(a.nodeValue);
                }
            } else if (a.nodeName in Bd) {
                b.push(Bd[a.nodeName]);
            } else {
                for (a = a.firstChild; a;) {
                    Dd(a, b, c);
                    a = a.nextSibling;
                }
            }
        }
    }
    function jd(a) {
        if (a && typeof a.length == "number") {
            if (ja(a)) {
                return typeof a.item == "function" || typeof a.item == "string";
            }
            if (ia(a)) {
                return typeof a.item == "function";
            }
        }
        return p;
    }
    function Ed(a, b, c) {
        if (!b && !c) {
            return n;
        }
        var d = b ? b.toUpperCase() : n;
        return Fd(
            a,
            function (a) {
                return (!d || a.nodeName == d) && (!c || D(a, c));
            },
            l
        );
    }
    function J(a, b) {
        return Ed(a, n, b);
    }
    function Fd(a, b, c, d) {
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
    function Zc(a) {
        this.b = a || s.document || document;
    }
    r = Zc.prototype;
    r.Cj = function (a, b, c) {
        return hd(this.b, arguments);
    };
    r.createElement = function (a) {
        return this.b.createElement(a);
    };
    function Gd(a) {
        return ed(a.b);
    }
    function Hd(a) {
        return fd(a.b);
    }
    r.appendChild = function (a, b) {
        a.appendChild(b);
    };
    r.df = nd;
    r.cf = od;
    r.af = function (a) {
        var b;
        var c = a.parentNode;
        if (c && c.nodeType != 11) {
            if (a.removeNode) {
                return a.removeNode(p);
            }
            while ((b = a.firstChild)) {
                c.insertBefore(b, a);
            }
            return qd(a);
        }
    };
    r.contains = wd;
    r.Pd = Fd;
    var Id = "StopIteration" in s ? s.StopIteration : Error("StopIteration");
    function Jd() {}
    Jd.prototype.b = function () {
        g(Id);
    };
    Jd.prototype.Db = function () {
        return this;
    };
    function Kd(a) {
        if (a instanceof Jd) {
            return a;
        }
        if (typeof a.Db == "function") {
            return a.Db(p);
        }
        if (ga(a)) {
            var b = 0;
            var c = new Jd();
            c.b = function () {
                while (true) {
                    if (b >= a.length) {
                        g(Id);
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
    function Ld(a, b) {
        if (ga(a)) {
            try {
                z(a, b, h);
            } catch (c) {
                if (c !== Id) {
                    g(c);
                }
            }
        } else {
            a = Kd(a);
            try {
                while (true) {
                    b.call(h, a.b(), h, a);
                }
            } catch (d) {
                if (d !== Id) {
                    g(d);
                }
            }
        }
    }
    function Md(a) {
        if (ga(a)) {
            return Rb(a);
        }
        a = Kd(a);
        var b = [];
        Ld(a, function (a) {
            b.push(a);
        });
        return b;
    }
    function Nd(a) {
        if (typeof a.La == "function") {
            return a.La();
        }
        if (u(a)) {
            return a.split("");
        }
        if (ga(a)) {
            var b = [];
            for (var c = a.length, d = 0; d < c; d++) {
                b.push(a[d]);
            }
            return b;
        }
        return jc(a);
    }
    function Od(a, b, c) {
        if (typeof a.forEach == "function") {
            a.forEach(b, c);
        } else if (ga(a) || u(a)) {
            z(a, b, c);
        } else {
            var d;
            if (typeof a.$a == "function") {
                d = a.$a();
            } else if (typeof a.La != "function") {
                if (ga(a) || u(a)) {
                    d = [];
                    for (var e = a.length, f = 0; f < e; f++) {
                        d.push(f);
                    }
                } else {
                    d = kc(a);
                }
            } else {
                d = h;
            }
            var e = Nd(a);
            for (var f = e.length, k = 0; k < f; k++) {
                b.call(c, e[k], d && d[k], a);
            }
        }
    }
    function Pd(a, b) {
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
            if (a instanceof Pd) {
                c = a.$a();
                d = a.La();
            } else {
                c = kc(a);
                d = jc(a);
            }
            for (var e = 0; e < c.length; e++) {
                this.set(c[e], d[e]);
            }
        }
    }
    r = Pd.prototype;
    r.P = 0;
    r.sc = 0;
    r.Gb = function () {
        return this.P;
    };
    r.La = function () {
        Qd(this);
        var a = [];
        for (var b = 0; b < this.b.length; b++) {
            a.push(this.e[this.b[b]]);
        }
        return a;
    };
    r.$a = function () {
        Qd(this);
        return this.b.concat();
    };
    r.clear = function () {
        this.e = {};
        this.sc = this.P = this.b.length = 0;
    };
    r.remove = function (a) {
        if (Rd(this.e, a)) {
            delete this.e[a];
            this.P--;
            this.sc++;
            if (this.b.length > this.P * 2) {
                Qd(this);
            }
            return l;
        } else {
            return p;
        }
    };
    function Qd(a) {
        if (a.P != a.b.length) {
            for (var b = 0, c = 0; b < a.b.length;) {
                var d = a.b[b];
                if (Rd(a.e, d)) {
                    a.b[c++] = d;
                }
                b++;
            }
            a.b.length = c;
        }
        if (a.P != a.b.length) {
            var e = {};
            var c = (b = 0);
            for (; b < a.b.length;) {
                d = a.b[b];
                if (!Rd(e, d)) {
                    a.b[c++] = d;
                    e[d] = 1;
                }
                b++;
            }
            a.b.length = c;
        }
    }
    r.get = function (a, b) {
        if (Rd(this.e, a)) {
            return this.e[a];
        } else {
            return b;
        }
    };
    r.set = function (a, b) {
        if (!Rd(this.e, a)) {
            this.P++;
            this.b.push(a);
            this.sc++;
        }
        this.e[a] = b;
    };
    r.Q = function () {
        return new Pd(this);
    };
    r.Db = function (a) {
        Qd(this);
        var b = 0;
        var c = this.b;
        var d = this.e;
        var e = this.sc;
        var f = this;
        var k = new Jd();
        k.b = function () {
            while (true) {
                if (e != f.sc) {
                    g(Error("The map has changed since the iterator was created"));
                }
                if (b >= c.length) {
                    g(Id);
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
    function Rd(a, b) {
        return Object.prototype.hasOwnProperty.call(a, b);
    }
    function Sd(a) {
        var b = [];
        Td(a, b, Ud);
        return b.join("&");
    }
    function Td(a, b, c) {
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
                        e = Vd(e);
                        if (e != n) {
                            for (var m, q = 0; (m = e[q]); q++) {
                                c(b, k, m);
                            }
                        }
                        break;
                    default:
                        m = Vd(e);
                        if (m != n) {
                            c(b, k, m);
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
    function Wd(a, b, c) {
        var d = a.get(b);
        if (!d) {
            d = [];
            a.set(b, d);
        }
        d.push(c);
    }
    function Ud(a, b, c) {
        a.push(encodeURIComponent(b) + "=" + encodeURIComponent(c));
    }
    function Vd(a) {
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
    function Xd(a) {
        if ((a = a.elements.is_private)) {
            if (a.type) {
                return Vd(a);
            }
            for (var b = 0; b < a.length; b++) {
                var c = Vd(a[b]);
                if (c) {
                    return c;
                }
            }
        }
        return n;
    }
    var Yd = /<[^>]*>|&[^;]+;/g;
    var Zd = RegExp("^[^֑-߿יִ-﷿ﹰ-ﻼ]*[A-Za-zÀ-ÖØ-öø-ʸ̀-֐ࠀ-῿Ⰰ-﬜︀-﹯﻽-￿]");
    var $d = RegExp("^[^A-Za-zÀ-ÖØ-öø-ʸ̀-֐ࠀ-῿Ⰰ-﬜︀-﹯﻽-￿]*[֑-߿יִ-﷿ﹰ-ﻼ]");
    function ae(a, b) {
        return $d.test(b ? a.replace(Yd, " ") : a);
    }
    var K = {
        Bf: p,
        of: {
            "url-identifier": "?spf=1",
            "link-class": "spf-link",
            "nolink-class": n,
            "request-timeout": 0,
            "cache-lifetime": 600000,
            "navigate-started-callback": n,
            "navigate-history-callback": n,
            "navigate-received-callback": n,
            "navigate-processed-callback": n,
            "load-received-callback": n,
            "load-processed-callback": n,
            "transition-class": "spf-transition",
            "transition-duration": 425,
            "transition-forward-parent-class": "spf-transition-forward",
            "transition-reverse-parent-class": "spf-transition-reverse",
            "transition-current-child-class": "spf-current",
            "transition-forward-child-class": "spf-forward",
            "transition-reverse-child-class": "spf-reverse"
        },
        config: {},
        now: function () {
            return +new Date();
        },
        getKey: function (a) {
            return a["spf-key"] || (a["spf-key"] = K.now() + "-" + ++K.vb);
        },
        vb: 0
    };
    K.debug = {};
    K.debug.debug = function (a) {
        K.debug.log("debug", arguments);
    };
    K.debug.info = function (a) {
        K.debug.log("info", arguments);
    };
    K.debug.warn = function (a) {
        K.debug.log("warn", arguments);
    };
    K.debug.error = function (a) {
        K.debug.log("error", arguments);
    };
    K.debug.log = function (a, b) {
        if (K.Bf && window.console && !(K.debug.Ia[a] < K.debug.Ia[K.debug.Pi])) {
            b = Array.prototype.slice.call(b, 0);
            var c = K.now();
            var d = (c - K.debug.Ri) / 1000;
            if (d.toFixed) {
                for (d = d.toFixed(3); d.length < 8;) {
                    d = " " + d;
                }
            } else {
                d = "" + d;
            }
            b.unshift(d + "s: ");
            if (K.debug.Qi) {
                b.unshift("[spf]");
                c = "spf_debug_" + c;
                window[c] = b;
                var d = "window.console." + a + "(";
                for (var e = 0, f = b.length; e < f; e++) {
                    d += e > 0 ? "," : "";
                    d += c + "[" + e + "]";
                }
                eval("(" + (d + ")") + ")");
            } else {
                b.unshift("[spf." + a + "]");
                window.console.log(b.join(" "));
            }
        }
    };
    K.debug.Ri = K.now();
    K.debug.Qi = !!window.console && !eval("/*@cc_on!@*/false");
    K.debug.Ia = {
        debug: 1,
        info: 2,
        warn: 3,
        error: 4
    };
    K.debug.Pi = "info";
    K.history = {};
    function be(a) {
        this.i = a;
        this.e = 0;
        this.b = window.location.href;
        var b = this;
        this.g = function () {
            b.wg.apply(b, arguments);
        };
    }
    r = be.prototype;
    r.enable = function (a) {
        this.b = window.location.href;
        this.replace(this.b, n, a);
        window.addEventListener("popstate", this.g, p);
    };
    r.disable = function () {
        window.removeEventListener("popstate", this.g, p);
    };
    r.wg = function (a) {
        var b = window.location.href;
        K.debug.info("history.pop ", "url=", b, "evt=", a);
        if (a.state) {
            a = a.state;
            if (b == this.b) {
                this.e = a["spf-timestamp"];
                window.history.replaceState(a, "", b);
                K.debug.debug("    replaceState:  ", "url=", b, "state=", a);
            } else {
                var c = a["spf-timestamp"];
                a["spf-back"] = !!(c < this.e);
                this.e = c;
                this.b = b;
                this.i(b, a);
            }
        }
    };
    r.add = function (a, b, c) {
        K.debug.info("history.add ", a);
        ce(this, p, a, b, c);
    };
    r.replace = function (a, b, c) {
        K.debug.info("history.replace ", a);
        ce(this, l, a, b, c);
    };
    function ce(a, b, c, d, e) {
        if (c || d) {
            c = c || window.location.href;
            d = d || {};
            a.e = K.now();
            d["spf-timestamp"] = a.e;
            if (b) {
                window.history.replaceState(d, "", c);
                K.debug.debug("    replaceState:  ", "url=", c, "state=", d);
            } else {
                window.history.pushState(d, "", c);
                K.debug.debug("    pushState:  ", "url=", c, "state=", d);
            }
            a.b = c;
            if (!e) {
                a.i(c, d);
            }
        }
    }
    K.history.init = function (a) {
        if (!K.history.Pa) {
            if (!K.history.Hb) {
                K.history.Hb = new be(a);
            }
            K.history.Hb.enable(l);
            K.history.Pa = l;
        }
    };
    K.history.dispose = function () {
        if (K.history.Pa) {
            K.history.Hb.disable();
            K.history.Pa = p;
        }
    };
    K.history.add = function (a, b, c) {
        K.history.Hb.add(a, b, c);
    };
    K.history.Pa = p;
    K.W = {};
    K.W.get = function (a) {
        if (K.W.R && a in K.W.R) {
            var b = K.W.R[a];
            if (b && b.data) {
                var c = K.now() - b.e;
                if (isNaN(b.b) || c < b.b) {
                    return b.data;
                }
            }
            K.W.remove(a);
        }
    };
    K.W.set = function (a, b, c) {
        if (!K.W.R) {
            K.W.R = {};
        }
        c = parseInt(c, 10);
        if (!(c <= 0)) {
            K.W.R[a] = new de(b, c);
            setTimeout(K.W.Rd, 1000);
        }
    };
    K.W.remove = function (a) {
        if (K.W.R && a in K.W.R) {
            delete K.W.R[a];
        }
    };
    K.W.clear = function () {
        delete K.W.R;
    };
    K.W.Rd = function () {
        if (K.W.R) {
            for (var a in K.W.R) {
                var b = K.W.R[a];
                if (!b || !b.data) {
                    delete K.W.R[a];
                } else {
                    var c = K.now() - b.e;
                    if (!isNaN(b.b) && c >= b.b) {
                        delete K.W.R[a];
                    }
                }
            }
        }
    };
    function de(a, b) {
        this.data = a;
        this.b = b;
        this.e = K.now();
    }
    K.J = {};
    K.J.ta = {};
    K.J.ta.get = function (a) {
        return (a.className && a.className.match(/\S+/g)) || [];
    };
    K.J.ta.has = Array.prototype.indexOf
        ? function (a, b) {
              var c = K.J.ta.get(a);
              return Array.prototype.indexOf.call(c, b) != -1;
          }
        : function (a, b) {
              var c = K.J.ta.get(a);
              for (var d = 0, e = c.length; d < e; d++) {
                  if (c[d] == b) {
                      return l;
                  }
              }
              return p;
          };
    K.J.ta.add = function (a, b) {
        if (!K.J.ta.has(a, b)) {
            a.className += " " + b;
        }
    };
    K.J.ta.remove = Array.prototype.filter
        ? function (a, b) {
              var c = K.J.ta.get(a);
              var c = Array.prototype.filter.call(c, function (a) {
                  return a != b;
              });
              a.className = c.join(" ");
          }
        : function (a, b) {
              var c = K.J.ta.get(a);
              var d = [];
              for (var e = 0, f = c.length; e < f; e++) {
                  if (c[e] != b) {
                      d.push(c[e]);
                  }
              }
              a.className = d.join(" ");
          };
    K.J.query = function (a) {
        if (document.querySelectorAll) {
            return document.querySelectorAll(a);
        }
        if (K.J.vf) {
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
    };
    K.J.df = function (a, b) {
        b.parentNode.insertBefore(a, b);
    };
    K.J.cf = function (a, b) {
        b.parentNode.insertBefore(a, b.nextSibling);
    };
    K.J.af = function (a) {
        var b;
        var c = a.parentNode;
        if (c && c.nodeType != 11) {
            if (a.removeNode) {
                return a.removeNode(p);
            }
            while ((b = a.firstChild)) {
                c.insertBefore(b, a);
            }
            return c.removeChild(a);
        }
    };
    K.J.ai = function (a, b) {
        if (b) {
            for (var c; (c = a.firstChild);) {
                b.appendChild(c);
            }
            a.appendChild(b);
        }
    };
    K.J.Pd = function (a, b) {
        while (a) {
            if (b(a)) {
                return a;
            }
            a = a.parentNode;
        }
        return n;
    };
    K.J.di = function (a, b) {
        for (var c in b) {
            var d = b[c];
            if (c == "class") {
                a.className = d;
            } else if (c == "style") {
                a.style.cssText = d;
            } else {
                a.setAttribute(c, d);
            }
        }
    };
    K.J.vf = navigator.appName == "Microsoft Internet Explorer";
    K.J.url = {};
    K.J.url.absolute = function (a) {
        var b = document.createElement("a");
        b.href = a;
        return b.href;
    };
    K.J.dataset = {};
    K.J.dataset.get = function (a, b) {
        if (a.dataset) {
            return a.dataset[b];
        } else {
            return a.getAttribute("data-" + K.ma.Cf(b));
        }
    };
    K.J.dataset.set = function (a, b, c) {
        if (a.dataset) {
            a.dataset[b] = c;
        } else {
            a.setAttribute("data-" + K.ma.Cf(b), c);
        }
    };
    K.U = {};
    K.U.ga = function (a, b, c) {
        if (!(a in K.U.$)) {
            K.U.$[a] = [];
        }
        K.U.$[a].push([b, c]);
    };
    K.U.Sa = function (a, b, c) {
        if (a in K.U.$) {
            a = K.U.$[a];
            for (var d = 0, e = a.length; d < e; d++) {
                if (a[d] && a[d][0] == b && a[d][1] == c) {
                    a[d] = n;
                    break;
                }
            }
        }
    };
    K.U.L = function (a, b) {
        if (a in K.U.$) {
            var c = K.U.$[a];
            var d = Array.prototype.slice.call(arguments, 1);
            for (var e = 0, f = c.length; e < f; e++) {
                if (c[e]) {
                    c[e][0].apply(c[e][1], d);
                }
            }
        }
    };
    K.U.clear = function (a) {
        if (a) {
            if (a in K.U.$) {
                delete K.U.$[a];
            }
        } else {
            K.U.$ = {};
        }
    };
    K.U.$ = {};
    K.ma = {};
    K.ma.contains = function (a, b) {
        return a.indexOf(b) != -1;
    };
    K.ma.fi = function (a) {
        return a.lastIndexOf("?", 0) == 0;
    };
    K.ma.ni = function (a) {
        var b = a.length - 9;
        return b >= 0 && a.indexOf("-callback", b) == b;
    };
    K.ma.bd = function (a) {
        var b = 0;
        for (var c = 0, d = a.length; c < d; ++c) {
            b = b * 31 + a.charCodeAt(c);
            b %= 4294967296;
        }
        return b;
    };
    K.ma.Cf = function (a) {
        return String(a)
            .replace(/([A-Z])/g, "-$1")
            .toLowerCase();
    };
    K.A = {};
    K.A.scripts = {};
    K.A.scripts.eval = function (a, b) {
        if (window.execScript) {
            window.execScript(a, "JavaScript");
        } else {
            var c = document.createElement("script");
            c.appendChild(document.createTextNode(a));
            var d = document.getElementsByTagName("head")[0] || document.body;
            d.insertBefore(c, d.firstChild);
        }
        if (b) {
            b();
        }
    };
    K.A.scripts.load = function (a, b, c) {
        var d = K.A.scripts.Zb + K.ma.bd(a);
        c = c || "";
        var e = document.getElementById(d);
        var f = e && K.J.dataset.get(e, "loaded");
        var k = e && !f;
        if (f) {
            if (b) {
                b();
            }
            return e;
        }
        if (b) {
            K.U.ga(d, b);
        }
        if (k) {
            return e;
        }
        var m = c ? K.J.query("script." + c) : [];
        var q = K.A.scripts.gb(a, d, c, function () {
            if (!K.J.dataset.get(q, "loaded")) {
                K.J.dataset.set(q, "loaded", "true");
                K.A.scripts.tc(m);
                K.U.L(d);
                K.U.clear(d);
            }
        });
        return q;
    };
    K.A.scripts.gb = function (a, b, c, d) {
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
    };
    K.A.scripts.Ij = function (a) {
        if ((a = document.getElementById(K.A.scripts.Zb + K.ma.bd(a)))) {
            K.A.scripts.tc([a]);
        }
    };
    K.A.scripts.tc = function (a) {
        for (var b = 0; b < a.length; b++) {
            K.U.clear(a[b].id);
            a[b].parentNode.removeChild(a[b]);
        }
    };
    K.A.scripts.Ja = function (a) {
        if (K.J.vf) {
            document.createElement("script").src = a;
        } else {
            var b = document.createElement("object");
            b.data = a;
            b.width = 0;
            b.height = 0;
            document.body.appendChild(b);
        }
    };
    K.A.scripts.execute = function (a, b) {
        if (a) {
            var c = K.A.scripts.zc(a);
            var d = function () {
                if (c.length > 0) {
                    var a = c.shift();
                    var f = a[0];
                    var k = a[2];
                    if (a[1]) {
                        K.A.scripts.load(f, d, k);
                    } else {
                        K.A.scripts.eval(f, d);
                    }
                } else if (b) {
                    b();
                }
            };
            d();
        } else if (b) {
            b();
        }
    };
    K.A.scripts.tf = function (a) {
        if (a) {
            a = K.A.scripts.zc(a);
            for (var b = 0; b < a.length; b++) {
                var c = a[b];
                var d = c[0];
                if (c[1]) {
                    K.A.scripts.Ja(d);
                }
            }
        }
    };
    K.A.scripts.zc = function (a) {
        var b = [];
        a.replace(K.A.scripts.Fi, function (a, d, e) {
            if ((a = d.match(K.A.scripts.Gi))) {
                a = a[1];
                d = (d = d.match(K.A.scripts.Ei)) ? d[1] : "";
                b.push([a, l, d]);
            } else {
                b.push([e, p, ""]);
            }
            return "";
        });
        return b;
    };
    K.A.scripts.Zb = "js-";
    K.A.scripts.Fi = /\x3cscript([\s\S]*?)\x3e([\s\S]*?)\x3c\/script\x3e/gi;
    K.A.scripts.Gi = /src="([\S]+)"/;
    K.A.scripts.Ei = /class="([\S]+)"/;
    K.A.styles = {};
    K.A.styles.eval = function (a) {
        var b = document.createElement("style");
        (document.getElementsByTagName("head")[0] || document.body).appendChild(b);
        if ("styleSheet" in b) {
            b.styleSheet.cssText = a;
        } else {
            b.appendChild(document.createTextNode(a));
        }
    };
    K.A.styles.load = function (a) {
        var b = K.A.styles.Zb + K.ma.bd(a);
        var c = document.getElementById(b);
        if (c) {
            return c;
        } else {
            return (c = K.A.styles.gb(a, b));
        }
    };
    K.A.styles.gb = function (a, b, c) {
        var d = document.createElement("link");
        d.id = b;
        d.rel = "stylesheet";
        d.href = a;
        a = c || document;
        (a.getElementsByTagName("head")[0] || a.body).appendChild(d);
        return d;
    };
    K.A.styles.Ij = function (a) {
        if ((a = document.getElementById(K.A.styles.Zb + K.ma.bd(a)))) {
            a.parentNode.removeChild(a);
        }
    };
    K.A.styles.Ja = function (a) {
        var b = K.A.styles.Zb + "preload";
        var c = document.getElementById(b);
        if (!c) {
            c = document.createElement("iframe");
            c.id = b;
            c.src = 'javascript:""';
            c.style.display = "none";
            document.body.appendChild(c);
        }
        setTimeout(function () {
            K.A.styles.gb(a, "", c.contentWindow.document);
        }, 0);
    };
    K.A.styles.bi = function (a) {
        if (a) {
            a = K.A.styles.zc(a);
            for (var b = 0; b < a.length; b++) {
                var c = a[b];
                var d = c[0];
                if (c[1]) {
                    K.A.styles.load(d);
                } else {
                    K.A.styles.eval(d);
                }
            }
        }
    };
    K.A.styles.Ii = function (a) {
        if (a) {
            a = K.A.styles.zc(a);
            for (var b = 0; b < a.length; b++) {
                var c = a[b];
                var d = c[0];
                if (c[1]) {
                    K.A.styles.Ja(d);
                }
            }
        }
    };
    K.A.styles.zc = function (a) {
        var b = [];
        a.replace(K.A.styles.Ci, function (a, d) {
            if (K.ma.contains(d, 'rel="stylesheet"')) {
                var e = d.match(K.A.styles.Bi);
                if (e) {
                    b.push([e[1], l]);
                }
            }
        });
        a.replace(K.A.styles.Di, function (a, d, e) {
            if (e) {
                b.push([e, p]);
            }
        });
        return b;
    };
    K.A.styles.Zb = "css-";
    K.A.styles.Ci = /\x3clink([\s\S]*?)\x3e/gi;
    K.A.styles.Di = /\x3cstyle([\s\S]*?)\x3e([\s\S]*?)\x3c\/style/gi;
    K.A.styles.Bi = /href="([\S]+)"/;
    K.A.jb = {};
    K.A.jb.get = function (a, b) {
        return K.A.jb.send("GET", a, n, b);
    };
    K.A.jb.pm = function (a, b, c) {
        return K.A.jb.send("POST", a, b, c);
    };
    K.A.jb.send = function (a, b, c, d) {
        c = d || {};
        var e = c.C || function () {};
        var f = c.onError || function () {};
        var k = c.Jd || function () {};
        var m;
        var q = K.A.jb.create();
        q.open(a, b, l);
        q.timing = {};
        var B = q.abort;
        q.abort = function () {
            clearTimeout(m);
            q.onreadystatechange = n;
            B.call(q);
        };
        q.onreadystatechange = function () {
            var a = q.timing;
            if (q.readyState == 2) {
                a.responseStart = a.responseStart || K.now();
            } else if (q.readyState == 4) {
                a.responseEnd = a.responseEnd || K.now();
                clearTimeout(m);
                switch (q.status) {
                    case 200:
                    case 204:
                    case 304:
                        e(q);
                        break;
                    default:
                        f(q);
                }
            }
        };
        if (c.gf > 0) {
            m = setTimeout(function () {
                q.abort();
                k(q);
            }, c.gf);
        }
        q.timing.fetchStart = K.now();
        q.send(n);
        return q;
    };
    var ee;
    ee =
        "XMLHttpRequest" in window
            ? function () {
                  return new XMLHttpRequest();
              }
            : "ActiveXObject" in window
              ? function () {
                    return new ActiveXObject("Microsoft.XMLHTTP");
                }
              : h;
    K.A.jb.create = ee;
    K.D = {};
    K.D.init = function () {
        if (!K.D.Pa) {
            document.addEventListener("click", K.D.uf, p);
            K.D.Pa = l;
        }
    };
    K.D.dispose = function () {
        if (K.D.Pa) {
            document.removeEventListener("click", K.D.uf, p);
            K.D.Pa = p;
        }
    };
    K.D.uf = function (a) {
        K.debug.debug("nav.handleClick ", "evt=", a);
        if (a.metaKey || a.altKey || a.ctrlKey || a.shiftKey) {
            K.debug.debug("    ignoring click with modifier key");
        } else if (a.button > 0) {
            K.debug.debug("    ignoring click with alternate button");
        } else {
            var b = K.J.Pd(a.target, function (a) {
                return K.J.ta.has(a, K.config["link-class"]);
            });
            if (
                b &&
                (!K.config["nolink-class"] ||
                    !K.J.Pd(a.target, function (a) {
                        return K.J.ta.has(a, K.config["nolink-class"]);
                    }))
            ) {
                b = b.href;
                if (!b || b == window.location.href) {
                    a.preventDefault();
                } else {
                    K.U.L("navigate-started-callback", b);
                    try {
                        K.history.add(b);
                        a.preventDefault();
                    } catch (c) {
                        K.debug.error(">> error caught, ignoring click ", "err=", c);
                    }
                }
            }
        }
    };
    K.D.oi = function (a, b) {
        var c = !!b && !!b["spf-back"];
        K.debug.debug("nav.handleHistory ", "url=", a, "state=", b);
        K.U.L("navigate-history-callback", a);
        K.D.pi(a, c);
    };
    K.D.navigate = function (a) {
        if (a && a != window.location.href) {
            K.U.L("navigate-started-callback", a);
            try {
                K.history.add(a);
            } catch (b) {
                K.debug.error(">> error caught, redirecting ", "url=", a, "err=", b);
                window.location.href = a;
            }
        }
    };
    K.D.pi = function (a, b) {
        K.debug.info("nav.navigate ", a, b);
        if (K.D.Pa) {
            if (K.D.ea) {
                K.debug.warn("aborting previous navigate ", "xhr=", K.D.ea);
                K.D.ea.abort();
                K.D.ea = n;
            }
            var c = K.D.request(
                a,
                function (a, c) {
                    K.D.ea = n;
                    K.D.Ac(c, b, "navigate-processed-callback");
                },
                function (a) {
                    K.debug.warn("navigate failed, redirecting ", "url=", a);
                    K.D.ea = n;
                    window.location.href = a;
                },
                "navigate-received-callback"
            );
            K.D.ea = c;
        } else {
            K.debug.error(">> nav not initialized");
        }
    };
    K.D.load = function (a, b, c) {
        K.debug.info("nav.load ", a);
        return K.D.request(
            a,
            function (a, c) {
                K.D.Ac(c, p, "load-processed-callback");
                if (b) {
                    b(a, c);
                }
            },
            function (a) {
                K.debug.warn("load failed ", "url=", a);
                if (c) {
                    c(a);
                }
            },
            "load-received-callback"
        );
    };
    K.D.request = function (a, b, c, d) {
        function e(c) {
            K.debug.debug("    XHR success", "xhr=", c);
            B.navigationStart = q;
            if (c.timing) {
                for (var e in c.timing) {
                    B[e] = c.timing[e];
                }
            }
            try {
                var m = "JSON" in window ? JSON.parse(c.responseText) : eval("(" + c.responseText + ")");
            } catch ($) {
                K.debug.debug("    JSON parse failed");
                f(c);
                return;
            }
            K.W.set(k, m, K.config["cache-lifetime"]);
            m.timing = B;
            if (d) {
                K.U.L(d, a, m);
            }
            if (b) {
                b(a, m);
            }
        }
        function f(b) {
            K.debug.debug("    XHR error", "xhr=", b);
            if (c) {
                c(a);
            }
        }
        K.debug.debug("nav.request ", a);
        var k = K.J.url.absolute(a);
        K.debug.debug("    converted to absolute url ", k);
        var m = K.config["url-identifier"] || "";
        if (m && !K.ma.contains(k, m) && K.ma.fi(m)) {
            k = K.ma.contains(k, "?") ? k + m.replace("?", "&") : k + m;
        }
        var q = K.now();
        var B = {};
        B.fetchStart = K.now();
        if ((m = K.W.get(k))) {
            B.responseStart = B.responseEnd = K.now();
            B.navigationStart = q;
            m.timing = B;
            K.debug.debug("    cached response found ", m);
            if (d) {
                K.U.L(d, a, m);
            }
            if (b) {
                b(a, m);
            }
        } else {
            K.debug.debug("    sending XHR");
            B = {};
            return K.A.jb.get(k, {
                gf: K.config["request-timeout"],
                C: e,
                onError: f,
                Jd: f
            });
        }
    };
    K.D.Ac = function (a, b, c) {
        function d() {
            if (m == 0) {
                K.A.scripts.execute(a.js, function () {
                    K.debug.debug("    executed scripts");
                    if (c) {
                        K.U.L(c, a);
                    }
                });
                m--;
            }
        }
        K.debug.info("nav.process ", a, b);
        K.A.styles.bi(a.css);
        K.debug.debug("    installed styles");
        if (a.title) {
            document.title = a.title;
        }
        var e = a.attr || {};
        var f;
        for (f in e) {
            var k = document.getElementById(f);
            if (k) {
                K.J.di(k, e[f]);
                K.debug.debug("    set attributes ", f);
            }
        }
        var m = 0;
        var e = a.html || {};
        if (Object.keys) {
            m = Object.keys(e).length;
        } else {
            for (f in e) {
                m++;
            }
        }
        for (f in e) {
            if ((k = document.getElementById(f))) {
                var q = e[f];
                var B = K.getKey(k);
                if (!K.D.Zh || !K.J.ta.has(k, K.config["transition-class"])) {
                    k.innerHTML = q;
                    K.debug.debug("    updated fragment content ", f);
                    K.A.scripts.execute(q, function () {
                        K.debug.debug("    executed fragment scripts ", f);
                        m--;
                        d();
                    });
                } else {
                    K.D.ad(B, l);
                    var I = [];
                    var k = {
                        reverse: !!b,
                        bf: q,
                        Wb: n,
                        Yb: n,
                        Xb: k,
                        $h: K.config["transition-current-child-class"],
                        ci: b ? K.config["transition-reverse-child-class"] : K.config["transition-forward-child-class"],
                        ef: b
                            ? K.config["transition-reverse-parent-class"]
                            : K.config["transition-forward-parent-class"]
                    };
                    I.push([
                        function (a, b) {
                            a.Wb = document.createElement("div");
                            a.Wb.className = a.$h;
                            K.J.ai(a.Xb, a.Wb);
                            a.Yb = document.createElement("div");
                            a.Yb.className = a.ci;
                            a.Yb.innerHTML = a.bf;
                            if (a.reverse) {
                                K.J.df(a.Yb, a.Wb);
                            } else {
                                K.J.cf(a.Yb, a.Wb);
                            }
                            b();
                        },
                        0
                    ]);
                    I.push([
                        function (a, b) {
                            K.J.ta.add(a.Xb, a.ef);
                            b();
                        },
                        0
                    ]);
                    I.push([
                        function (a, b) {
                            K.debug.debug("    updated fragment content ", a.Xb.id);
                            a.Xb.removeChild(a.Wb);
                            K.J.ta.remove(a.Xb, a.ef);
                            K.J.af(a.Yb);
                            b();
                        },
                        K.config["transition-duration"]
                    ]);
                    I.push([
                        function (a, b) {
                            K.A.scripts.execute(a.bf, function () {
                                K.debug.debug("    executed fragment scripts ", a.Xb.id);
                                m--;
                                d();
                                b();
                            });
                        },
                        0
                    ]);
                    K.D.$e[B] = {
                        Ze: 0,
                        Ye: I,
                        data: k
                    };
                    K.D.ad(B);
                }
            } else {
                m--;
            }
        }
        d();
    };
    K.D.ad = function (a, b) {
        var c = K.D.$e;
        if (a in c) {
            if (c[a].Ye.length > 0) {
                var d = c[a].Ye.shift();
                if (b) {
                    d[0](c[a].data, function () {
                        K.D.ad(a, b);
                    });
                } else {
                    c[a].Ze = setTimeout(function () {
                        d[0](c[a].data, function () {
                            K.D.ad(a, b);
                        });
                    }, d[1]);
                }
            } else {
                clearTimeout(c[a].Ze);
                delete c[a];
            }
        }
    };
    K.D.Ja = function (a, b, c) {
        K.debug.info("nav.preload ", a);
        return K.D.request(
            a,
            function (a, c) {
                K.D.fd(c);
                if (b) {
                    b(a, c);
                }
            },
            function (a) {
                K.debug.warn("preload failed ", "url=", a);
                if (c) {
                    c(a);
                }
            }
        );
    };
    K.D.fd = function (a) {
        K.debug.info("nav.preprocess ", a);
        K.A.styles.Ii(a.css);
        K.debug.debug("    preinstalled styles");
        var b = a.html || {};
        var c;
        for (c in b) {
            K.A.scripts.tf(b[c]);
            K.debug.debug("    preexecuted fragment scripts ", c);
        }
        K.A.scripts.tf(a.js);
        K.debug.debug("    preexecuted scripts");
    };
    K.D.Pa = p;
    K.D.$e = {};
    var fe = K.D;
    var ge;
    t: {
        var he = document.createElement("div");
        var ie = ["Webkit", "Moz", "Ms", "O", "Khtml"];
        for (var je = 0, ke = ie.length; je < ke; je++) {
            if (ie[je] + "Transition" in he.style) {
                ge = l;
                break t;
            }
        }
        ge = p;
    }
    fe.Zh = ge;
    K.ld = {};
    K.ld.init = function (a) {
        var b = !!window.history.pushState;
        K.debug.info("main.init ", "enable=", b);
        a = a || {};
        for (var c in K.of) {
            var d = c in a ? a[c] : K.of[c];
            K.config[c] = d;
            if (b && d && K.ma.ni(c)) {
                K.U.ga(c, d);
            }
        }
        K.debug.debug("    config", K.config);
        if (b) {
            K.history.init(K.D.oi);
            K.D.init();
        }
        return b;
    };
    K.ld.dispose = function () {
        K.D.dispose();
        K.history.dispose();
        K.U.clear();
        K.W.clear();
        K.config = {};
    };
    K.init = K.ld.init;
    K.dispose = K.ld.dispose;
    K.navigate = K.D.navigate;
    K.load = K.D.load;
    K.Ac = K.D.Ac;
    K.Ja = K.D.Ja;
    K.fd = K.D.fd;
    window.spf = K.Bf
        ? K
        : {
              init: K.init,
              dispose: K.dispose,
              navigate: K.navigate,
              load: K.load,
              process: K.Ac,
              preload: K.Ja,
              preprocess: K.fd
          };
    var le = (window.yt && window.yt.config_) || {};
    x("yt.config_", le);
    var me = (window.yt && window.yt.tokens_) || {};
    x("yt.tokens_", me);
    var ne = (window.yt && window.yt.globals_) || {};
    x("yt.globals_", ne);
    var oe = (window.yt && window.yt.msgs_) || {};
    x("yt.msgs_", oe);
    var pe = (window.yt && window.yt.timeouts_) || [];
    x("yt.timeouts_", pe);
    var qe = (window.yt && window.yt.intervals_) || [];
    x("yt.intervals_", qe);
    function re(a) {
        se(le, arguments);
    }
    function L(a, b) {
        if (a in le) {
            return le[a];
        } else {
            return b;
        }
    }
    function te(a) {
        se(me, arguments);
    }
    function N(a) {
        if (a in me) {
            return me[a];
        } else {
            return h;
        }
    }
    function ue(a) {
        for (var b = 0, c = arguments.length; b < c; ++b) {
            ne[arguments[b]] = 1;
        }
    }
    function P(a, b) {
        var c = window.setTimeout(a, b);
        pe.push(c);
        return c;
    }
    function ve(a, b) {
        var c = window.setInterval(a, b);
        qe.push(c);
        return c;
    }
    function we(a) {
        window.clearTimeout(a);
    }
    function xe(a) {
        window.clearInterval(a);
    }
    function ye(a) {
        se(oe, arguments);
    }
    function ze(a, b, c) {
        var d = b || {};
        if ((a = a in oe ? oe[a] : c)) {
            for (var e in d) {
                a = a.replace(RegExp("\\$" + e, "gi"), function () {
                    return d[e];
                });
            }
        }
        return a;
    }
    function Ae(a, b) {
        var c =
            L("I18N_PLURAL_RULES") ||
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
    function se(a, b) {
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
    var Be = navigator.appName == "Microsoft Internet Explorer";
    var Ce = {};
    function De(a, b, c, d) {
        if (L("EVENTS_TRACKER_INSTALLED")) {
            var e = Ce[a];
            if (!e) {
                var f = window._gaq._getAsyncTracker("eventsPageTracker");
                if (!f) {
                    return;
                }
                window._gaq.push(function () {
                    e = f._createEventTracker(a);
                    Ce[a] = e;
                });
            }
            var k = c || h;
            var m = d || h;
            window._gaq.push(function () {
                e._trackEvent(b, k, m);
            });
        }
    }
    function Q(a, b, c) {
        if (a.dataset) {
            a.dataset[Ee(b)] = c;
        } else {
            a.setAttribute("data-" + b, c);
        }
    }
    function R(a, b) {
        if (a.dataset) {
            return a.dataset[Ee(b)];
        } else {
            return a.getAttribute("data-" + b);
        }
    }
    function Fe(a, b) {
        if (a.dataset) {
            delete a.dataset[Ee(b)];
        } else {
            a.removeAttribute("data-" + b);
        }
    }
    function Ge(a, b) {
        if (a.dataset) {
            return Ee(b) in a.dataset;
        } else if (a.hasAttribute) {
            return !!a.hasAttribute("data-" + b);
        } else {
            return !!a.getAttribute("data-" + b);
        }
    }
    var He = {};
    function Ee(a) {
        return (
            He[a] ||
            (He[a] = String(a).replace(/\-([a-z])/g, function (a, c) {
                return c.toUpperCase();
            }))
        );
    }
    function Ie(a) {
        var b = a.__yt_uid_key;
        if (!b) {
            b = Je();
            a.__yt_uid_key = b;
        }
        return b;
    }
    var Je = t("yt.dom.getNextId_");
    if (!Je) {
        Je = function () {
            return ++Ke;
        };
        x("yt.dom.getNextId_", Je);
        var Ke = 0;
    }
    function Le(a) {
        var b = a.cloneNode(p);
        if (b.tagName == "TR" || b.tagName == "SELECT") {
            z(a.childNodes, function (a) {
                b.appendChild(Le(a));
            });
        } else {
            b.innerHTML = a.innerHTML;
        }
        return b;
    }
    function Me(a) {
        a = Le(F(a));
        a.removeAttribute("id");
        return a;
    }
    function Ne(a, b, c) {
        a = F(a);
        b = F(b);
        return !!Fd(
            a,
            function (a) {
                return a === b;
            },
            l,
            c
        );
    }
    function Oe(a, b, c) {
        a = ad(a, b, c);
        if (a.length) {
            return a[0];
        } else {
            return n;
        }
    }
    function Pe(a, b) {
        if ("disabled" in a) {
            a.disabled = !b;
        }
        if (a.nodeType == 1) {
            cc(a, "disabled", !b);
        }
        if (a.hasChildNodes()) {
            for (var c = 0, d; (d = a.childNodes[c]); ++c) {
                Pe(d, b);
            }
        }
    }
    function Qe(a) {
        function b(a) {
            var b = [];
            for (var c = 0, d = q.length; c < d && a > 0; c++) {
                var e = q[c];
                b.push(e.substring(0, a));
                a -= e.length;
            }
            return b;
        }
        function c(a) {
            f.innerHTML = d(a);
            a = (f.clientHeight || f.offsetHeight) <= B;
            f.innerHTML = "";
            return a;
        }
        function d(a) {
            var b = [];
            var c;
            for (c = 0; c < a.length; c++) {
                b.push(a[c]);
                if (m[c]) {
                    b.push(m[c]);
                }
            }
            if (m[c] && m[c].match(/^<\s*\//)) {
                b.push(m[c]);
            }
            b = b.join("");
            if (b.length < k.length) {
                return b + "&hellip;";
            } else {
                return b;
            }
        }
        var e = F(a);
        var f = Le(e);
        a.parentNode.appendChild(f);
        f.style.whiteSpace = "normal";
        f.style.lineHeight = "1.5em";
        var k = R(e, "original-html");
        if (!k) {
            k = e.innerHTML.replace(/^\s+|\s+$/, "");
            Q(e, "original-html", k);
        }
        a = /<[^>]+>/g;
        var m = k.match(a) || [];
        var q = k.replace(a, "<wbr>").split("<wbr>");
        var B = Re(f);
        a = 0;
        for (var e = q.join("").length + 1, I = []; a < e;) {
            var M = a + Math.round((e - a) / 2);
            var O = b(M);
            if (c(O)) {
                I = O;
                a = M + 1;
            } else {
                e = M - 1;
            }
        }
        qd(f);
        return d(I);
    }
    function Re(a) {
        var b = a.innerHTML;
        var c = "";
        for (var d = 0; d < 1; d++) {
            c += "&nbsp;<br>";
        }
        a.innerHTML = c;
        c = a.clientHeight || a.offsetHeight;
        a.innerHTML = b;
        return c;
    }
    function Se(a, b) {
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
    function Te() {
        var a = document;
        var b;
        Gb(["fullscreenElement", "fullScreenElement"], function (c) {
            b = Se(c, a);
            return !!b;
        });
        return b;
    }
    function Ue(a) {
        if ((a = a || window.event)) {
            for (var b in a) {
                if (!(b in Ve)) {
                    this[b] = a[b];
                }
            }
            this.scale = a.scale;
            this.rotation = a.rotation;
            this.Eb = a;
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
    r = Ue.prototype;
    r.Eb = n;
    r.type = "";
    r.target = n;
    r.relatedTarget = n;
    r.currentTarget = n;
    r.data = n;
    r.state = n;
    r.keyCode = 0;
    r.charCode = 0;
    r.altKey = p;
    r.ctrlKey = p;
    r.shiftKey = p;
    r.clientX = 0;
    r.clientY = 0;
    r.pageX = 0;
    r.pageY = 0;
    r.wheelDeltaX = 0;
    r.wheelDeltaY = 0;
    r.rotation = 0;
    r.scale = 1;
    r.preventDefault = function () {
        this.Eb.returnValue = p;
        if (this.Eb.preventDefault) {
            this.Eb.preventDefault();
        }
    };
    r.stopPropagation = function () {
        this.Eb.cancelBubble = l;
        if (this.Eb.stopPropagation) {
            this.Eb.stopPropagation();
        }
    };
    var Ve = {
        stopPropagation: 1,
        preventMouseEvent: 1,
        preventManipulation: 1,
        preventDefault: 1,
        layerX: 1,
        layerY: 1,
        scale: 1,
        rotation: 1
    };
    var We = t("yt.events.listeners_") || {};
    x("yt.events.listeners_", We);
    var Xe = t("yt.events.counter_") || {
        count: 0
    };
    x("yt.events.counter_", Xe);
    function Ye(a, b, c, d) {
        return lc(We, function (e) {
            return e[0] == a && e[1] == b && e[2] == c && e[4] == !!d;
        });
    }
    function S(a, b, c, d) {
        if (!a || (!a.addEventListener && !a.attachEvent)) {
            return "";
        }
        d = !!d;
        var e = Ye(a, b, c, d);
        if (e) {
            return e;
        }
        var e = ++Xe.count + "";
        var f = (b == "mouseenter" || b == "mouseleave") && !!a.addEventListener && !("onmouseenter" in document);
        var k;
        k = f
            ? function (d) {
                  d = new Ue(d);
                  if (
                      !Fd(
                          d.relatedTarget,
                          function (b) {
                              return b == a;
                          },
                          l
                      )
                  ) {
                      d.currentTarget = a;
                      d.type = b;
                      return c.call(a, d);
                  }
              }
            : function (b) {
                  b = new Ue(b);
                  b.currentTarget = a;
                  return c.call(a, b);
              };
        We[e] = [a, b, c, k, d];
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
    function Ze(a, b, c) {
        var d;
        return (d = S(
            a,
            b,
            function () {
                $e(d);
                c.apply(a, arguments);
            },
            h
        ));
    }
    function af(a, b) {
        bf(a, "click", b, function (a) {
            return a.nodeName.toLowerCase() === "li" && l;
        });
    }
    function T(a, b, c, d) {
        return bf(a, b, c, function (a) {
            return D(a, d);
        });
    }
    function bf(a, b, c, d) {
        var e = a || document;
        return S(e, b, function (a) {
            var b = Fd(
                a.target,
                function (a) {
                    return a === e || d(a);
                },
                l
            );
            if (b && b !== e && !b.disabled) {
                a.currentTarget = b;
                c.call(b, a);
            }
        });
    }
    function cf(a, b, c, d) {
        if ((a = Ye(a, b, c, !!d))) {
            $e(a);
        }
    }
    function $e(a) {
        if (typeof a == "string") {
            a = [a];
        }
        z(a, function (a) {
            if (a in We) {
                var c = We[a];
                var d = c[0];
                var e = c[1];
                var f = c[3];
                var c = c[4];
                if (d.removeEventListener) {
                    d.removeEventListener(e, f, c);
                } else {
                    d.detachEvent("on" + e, f);
                }
                delete We[a];
            }
        });
    }
    function df(a) {
        a = a || window.event;
        a = a.target || a.srcElement;
        if (a.nodeType == 3) {
            a = a.parentNode;
        }
        return a;
    }
    function ef(a) {
        a = a || window.event;
        a.cancelBubble = l;
        if (a.stopPropagation) {
            a.stopPropagation();
        }
    }
    function ff(a) {
        if (document.createEvent) {
            var b = document.createEvent("HTMLEvents");
            b.initEvent("click", l, l);
            a.dispatchEvent(b);
        } else {
            b = document.createEventObject();
            a.fireEvent("onclick", b);
        }
    }
    function gf(a) {
        this.b = a;
    }
    var hf = /\s*;\s*/;
    r = gf.prototype;
    r.set = function (a, b, c, d, e, f) {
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
                  : ";expires=" + new Date(w() + c * 1000).toUTCString();
        this.b.cookie = a + "=" + b + e + d + c + f;
    };
    r.get = function (a, b) {
        var c = a + "=";
        for (var d = (this.b.cookie || "").split(hf), e = 0, f; (f = d[e]); e++) {
            if (f.lastIndexOf(c, 0) == 0) {
                return f.substr(c.length);
            }
            if (f == a) {
                return "";
            }
        }
        return b;
    };
    r.remove = function (a, b, c) {
        var d = ea(this.get(a));
        this.set(a, "", 0, b, c);
        return d;
    };
    r.$a = function () {
        return jf(this).keys;
    };
    r.La = function () {
        return jf(this).Eh;
    };
    r.Gb = function () {
        if (!this.b.cookie) {
            return 0;
        } else {
            return (this.b.cookie || "").split(hf).length;
        }
    };
    r.clear = function () {
        var a = jf(this).keys;
        for (var b = a.length - 1; b >= 0; b--) {
            this.remove(a[b]);
        }
    };
    function jf(a) {
        a = (a.b.cookie || "").split(hf);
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
            Eh: c
        };
    }
    var kf = new gf(document);
    kf.e = 3950;
    function lf(a, b, c, d, e) {
        kf.set("" + a, b, c, d || "/", e || "youtube.com");
    }
    function mf(a, b) {
        return kf.get("" + a, b);
    }
    function nf(a, b, c) {
        return kf.remove("" + a, b || "/", c || "youtube.com");
    }
    function of() {
        var a = mf("PREF");
        if (a) {
            for (var a = unescape(a).split("&"), b = 0; b < a.length; b++) {
                var c = a[b].split("=");
                var d = c[0];
                if ((c = c[1])) {
                    pf[d] = c.toString();
                }
            }
        }
    }
    ca(of);
    var pf = t("yt.prefs.UserPrefs.prefs_") || {};
    x("yt.prefs.UserPrefs.prefs_", pf);
    function qf(a) {
        if (/^f([1-9][0-9]*)$/.test(a)) {
            g("ExpectedRegexMatch: " + a);
        }
    }
    function rf(a) {
        if (!/^\w+$/.test(a)) {
            g("ExpectedRegexMismatch: " + a);
        }
    }
    function sf(a) {
        a = pf[a] !== h ? pf[a].toString() : n;
        if (a != n && /^[A-Fa-f0-9]+$/.test(a)) {
            return parseInt(a, 16);
        } else {
            return n;
        }
    }
    of.prototype.get = function (a, b) {
        rf(a);
        qf(a);
        var c = pf[a] !== h ? pf[a].toString() : n;
        if (c != n) {
            return c;
        } else if (b) {
            return b;
        } else {
            return "";
        }
    };
    of.prototype.set = function (a, b) {
        rf(a);
        qf(a);
        if (b == n) {
            g("ExpectedNotNull");
        }
        pf[a] = b.toString();
    };
    function tf(a, b) {
        return !!((sf("f" + (Math.floor(b / 31) + 1)) || 0) & (1 << (b % 31)));
    }
    function uf(a, b) {
        var c = "f" + (Math.floor(a / 31) + 1);
        var d = 1 << (a % 31);
        var e = sf(c) || 0;
        var e = b ? e | d : e & ~d;
        if (e == 0) {
            delete pf[c];
        } else {
            d = e.toString(16);
            pf[c] = d.toString();
        }
    }
    of.prototype.remove = function (a) {
        rf(a);
        qf(a);
        delete pf[a];
    };
    function vf() {
        var a = [];
        var b;
        for (b in pf) {
            a.push(b + "=" + escape(pf[b]));
        }
        lf("PREF", a.join("&"), 315360000);
    }
    of.prototype.clear = function () {
        pf = {};
    };
    var wf = {
        Cl: 0,
        kk: 1,
        jf: 2,
        Yk: 3,
        lk: 4,
        dm: 5,
        fm: 6,
        cm: 7,
        am: 8,
        bm: 9,
        em: 10,
        $l: 11,
        Jl: 12,
        Il: 13,
        Hl: 14,
        Gk: 15,
        pl: 16,
        sl: 17,
        tl: 18,
        rl: 19,
        ql: 20,
        Kl: 21,
        pk: 22,
        Zl: 23,
        ok: 24,
        Tj: 25,
        qk: 26,
        Ek: 27,
        Fl: 28,
        nk: 29,
        El: 30,
        Rl: 31,
        Ql: 32,
        Bk: 33,
        Ol: 34,
        Ll: 35,
        Ml: 36,
        Nl: 37,
        Pl: 38,
        Zk: 39,
        xl: 40,
        Uj: 41,
        wl: 42,
        Wj: 43,
        hf: 44,
        sk: 45,
        kl: 46,
        Tl: 47,
        gm: 48,
        hm: 49,
        jm: 50,
        Gl: 51,
        ek: 52,
        gk: 53,
        ll: 54,
        Uk: 55,
        rk: 56,
        Dl: 57,
        Al: 58,
        Dk: 59,
        gl: 60,
        Vk: 61,
        $k: 62,
        Vj: 63,
        Wl: 64,
        $j: 65,
        Yj: 66,
        al: 67,
        jk: 68,
        wk: 69,
        Ok: 70,
        il: 71,
        Fk: 72,
        Bl: 73,
        bl: 74,
        kf: 75,
        Xj: 76,
        ul: 77,
        xk: 78,
        Ul: 79,
        Wk: 80,
        fk: 81,
        fl: 82,
        Pk: 83,
        Rk: 84,
        Qk: 85,
        Sk: 86,
        Tk: 87,
        ak: 88,
        Sj: 89,
        bk: 90,
        nl: 91,
        jl: 92,
        ik: 93,
        im: 94,
        Ak: 95,
        zk: 96,
        Ck: 97,
        Xk: 98,
        tk: 99,
        dl: 100,
        Ik: 101,
        Hk: 102,
        Kk: 103,
        Lk: 104,
        Jk: 105,
        Vl: 106,
        Qf: 107,
        yk: 108,
        zl: 109,
        Aj: 110,
        Mk: 111,
        Nk: 112,
        yl: 113,
        mk: 114,
        Yl: 115,
        Xl: 116,
        Sl: 117,
        hk: 118,
        Pf: 119,
        zj: 120,
        vk: 121,
        Zj: 122,
        ck: 123,
        uk: 124,
        dk: 125
    };
    function xf(a, b, c, d) {
        this.top = a;
        this.right = b;
        this.bottom = c;
        this.left = d;
    }
    r = xf.prototype;
    r.Q = function () {
        return new xf(this.top, this.right, this.bottom, this.left);
    };
    r.contains = function (a) {
        if (!this || !a) {
            return p;
        } else if (a instanceof xf) {
            return a.left >= this.left && a.right <= this.right && a.top >= this.top && a.bottom <= this.bottom;
        } else {
            return a.x >= this.left && a.x <= this.right && a.y >= this.top && a.y <= this.bottom;
        }
    };
    r.ceil = function () {
        this.top = Math.ceil(this.top);
        this.right = Math.ceil(this.right);
        this.bottom = Math.ceil(this.bottom);
        this.left = Math.ceil(this.left);
        return this;
    };
    r.floor = function () {
        this.top = Math.floor(this.top);
        this.right = Math.floor(this.right);
        this.bottom = Math.floor(this.bottom);
        this.left = Math.floor(this.left);
        return this;
    };
    r.round = function () {
        this.top = Math.round(this.top);
        this.right = Math.round(this.right);
        this.bottom = Math.round(this.bottom);
        this.left = Math.round(this.left);
        return this;
    };
    r.scale = function (a, b) {
        var c = ha(b) ? b : a;
        this.left *= a;
        this.right *= a;
        this.top *= c;
        this.bottom *= c;
        return this;
    };
    function yf(a, b, c, d) {
        this.left = a;
        this.top = b;
        this.width = c;
        this.height = d;
    }
    r = yf.prototype;
    r.Q = function () {
        return new yf(this.left, this.top, this.width, this.height);
    };
    r.contains = function (a) {
        if (a instanceof yf) {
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
    r.ceil = function () {
        this.left = Math.ceil(this.left);
        this.top = Math.ceil(this.top);
        this.width = Math.ceil(this.width);
        this.height = Math.ceil(this.height);
        return this;
    };
    r.floor = function () {
        this.left = Math.floor(this.left);
        this.top = Math.floor(this.top);
        this.width = Math.floor(this.width);
        this.height = Math.floor(this.height);
        return this;
    };
    r.round = function () {
        this.left = Math.round(this.left);
        this.top = Math.round(this.top);
        this.width = Math.round(this.width);
        this.height = Math.round(this.height);
        return this;
    };
    r.scale = function (a, b) {
        var c = ha(b) ? b : a;
        this.left *= a;
        this.width *= a;
        this.top *= c;
        this.height *= c;
        return this;
    };
    function zf(a, b, c) {
        if (u(b)) {
            Af(a, c, b);
        } else {
            hc(b, pa(Af, a));
        }
    }
    function Af(a, b, c) {
        var d;
        d = Ab(c);
        t: if (
            a.style[d] === h &&
            ((c = (Dc ? "Webkit" : Cc ? "Moz" : E ? "ms" : Bc ? "O" : n) + Bb(c)), a.style[c] !== h)
        ) {
            d = c;
            break t;
        }
        if (d) {
            a.style[d] = b;
        }
    }
    function Bf(a, b) {
        var c = $c(a);
        if (c.defaultView && c.defaultView.getComputedStyle && (c = c.defaultView.getComputedStyle(a, n))) {
            return c[b] || c.getPropertyValue(b) || "";
        } else {
            return "";
        }
    }
    function Cf(a, b) {
        return Bf(a, b) || (a.currentStyle ? a.currentStyle[b] : n) || (a.style && a.style[b]);
    }
    function Df(a) {
        var b = a.getBoundingClientRect();
        if (E) {
            a = a.ownerDocument;
            b.left -= a.documentElement.clientLeft + a.body.clientLeft;
            b.top -= a.documentElement.clientTop + a.body.clientTop;
        }
        return b;
    }
    function Ef(a) {
        if (E && !Rc(8)) {
            return a.offsetParent;
        }
        var b = $c(a);
        var c = Cf(a, "position");
        var d = c == "fixed" || c == "absolute";
        for (a = a.parentNode; a && a != b; a = a.parentNode) {
            c = Cf(a, "position");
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
    function Ff(a) {
        var b = new xf(0, Infinity, Infinity, 0);
        var c = Yc(a);
        var d = c.b.body;
        var e = c.b.documentElement;
        var f = !Dc && ed(c.b) ? c.b.documentElement : c.b.body;
        for (; (a = Ef(a));) {
            if (
                (!E || a.clientWidth != 0) &&
                (!Dc || a.clientHeight != 0 || a != d) &&
                a != d &&
                a != e &&
                Cf(a, "overflow") != "visible"
            ) {
                var k = Gf(a);
                var m;
                m = a;
                if (Cc && !Qc("1.9")) {
                    var q = parseFloat(Bf(m, "borderLeftWidth"));
                    if (Hf(m)) {
                        var B = m.offsetWidth - m.clientWidth - q - parseFloat(Bf(m, "borderRightWidth"));
                        var q = q + B;
                    }
                    m = new ec(q, parseFloat(Bf(m, "borderTopWidth")));
                } else {
                    m = new ec(m.clientLeft, m.clientTop);
                }
                k.x += m.x;
                k.y += m.y;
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
        c = dd(c.b.parentWindow || c.b.defaultView || window);
        b.right = Math.min(b.right, d + c.width);
        b.bottom = Math.min(b.bottom, f + c.height);
        if (b.top >= 0 && b.left >= 0 && b.bottom > b.top && b.right > b.left) {
            return b;
        } else {
            return n;
        }
    }
    function If(a) {
        var b = document.body;
        var c = Gf(a);
        var d = Gf(b);
        var e = Jf(b);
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
    function Gf(a) {
        var b;
        var c = $c(a);
        var d = Cf(a, "position");
        var e =
            Cc &&
            c.getBoxObjectFor &&
            !a.getBoundingClientRect &&
            d == "absolute" &&
            (b = c.getBoxObjectFor(a)) &&
            (b.screenX < 0 || b.screenY < 0);
        var f = new ec(0, 0);
        var k;
        b = c ? $c(c) : document;
        k = E && !Rc(9) && !Gd(Yc(b)) ? b.body : b.documentElement;
        if (a == k) {
            return f;
        }
        if (a.getBoundingClientRect) {
            b = Df(a);
            a = Hd(Yc(c));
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
                if (Dc && Cf(b, "position") == "fixed") {
                    f.x += c.body.scrollLeft;
                    f.y += c.body.scrollTop;
                    break;
                }
                b = b.offsetParent;
            } while (b && b != a);
            if (Bc || (Dc && d == "absolute")) {
                f.y -= c.body.offsetTop;
            }
            for (b = a; (b = Ef(b)) && b != c.body && b != k;) {
                f.x -= b.scrollLeft;
                if (!Bc || b.tagName != "TR") {
                    f.y -= b.scrollTop;
                }
            }
        }
        return f;
    }
    function Kf(a) {
        return Gf(a).x;
    }
    function Lf(a) {
        var b = new ec();
        if (a.nodeType == 1) {
            if (a.getBoundingClientRect) {
                var c = Df(a);
                b.x = c.left;
                b.y = c.top;
            } else {
                var c = Hd(Yc(a));
                var d = Gf(a);
                b.x = d.x - c.x;
                b.y = d.y - c.y;
            }
            if (Cc && !Qc(12)) {
                var e;
                if (E) {
                    e = "-ms-transform";
                } else if (Dc) {
                    e = "-webkit-transform";
                } else if (Bc) {
                    e = "-o-transform";
                } else if (Cc) {
                    e = "-moz-transform";
                }
                var f;
                if (e) {
                    f = Cf(a, e);
                }
                if (!f) {
                    f = Cf(a, "transform");
                }
                if (f) {
                    a = f.match(Mf);
                    a = !a ? new ec(0, 0) : new ec(parseFloat(a[1]), parseFloat(a[2]));
                } else {
                    a = new ec(0, 0);
                }
                b = new ec(b.x + a.x, b.y + a.y);
            }
        } else {
            e = ia(a.Ti);
            f = a;
            if (a.targetTouches) {
                f = a.targetTouches[0];
            } else if (e && a.lb.targetTouches) {
                f = a.lb.targetTouches[0];
            }
            b.x = f.clientX;
            b.y = f.clientY;
        }
        return b;
    }
    function Nf(a, b) {
        if (typeof a == "number") {
            a = (b ? Math.round(a) : a) + "px";
        }
        return a;
    }
    function Of(a, b) {
        a.style.height = Nf(b, l);
    }
    function Pf(a) {
        if (Cf(a, "display") != "none") {
            return Qf(a);
        }
        var b = a.style;
        var c = b.display;
        var d = b.visibility;
        var e = b.position;
        b.visibility = "hidden";
        b.position = "absolute";
        b.display = "inline";
        a = Qf(a);
        b.display = c;
        b.position = e;
        b.visibility = d;
        return a;
    }
    function Qf(a) {
        var b = a.offsetWidth;
        var c = a.offsetHeight;
        var d = Dc && !b && !c;
        if ((!ea(b) || d) && a.getBoundingClientRect) {
            a = Df(a);
            return new gc(a.right - a.left, a.bottom - a.top);
        } else {
            return new gc(b, c);
        }
    }
    function Rf(a) {
        var b = Gf(a);
        a = Pf(a);
        return new yf(b.x, b.y, a.width, a.height);
    }
    function Hf(a) {
        return Cf(a, "direction") == "rtl";
    }
    function Sf(a, b) {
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
    function Tf(a, b) {
        var c = a.currentStyle ? a.currentStyle[b] : n;
        if (c) {
            return Sf(a, c);
        } else {
            return 0;
        }
    }
    var Uf = {
        thin: 2,
        medium: 4,
        thick: 6
    };
    function Vf(a, b) {
        if ((a.currentStyle ? a.currentStyle[b + "Style"] : n) == "none") {
            return 0;
        }
        var c = a.currentStyle ? a.currentStyle[b + "Width"] : n;
        if (c in Uf) {
            return Uf[c];
        } else {
            return Sf(a, c);
        }
    }
    function Jf(a) {
        if (E) {
            var b = Vf(a, "borderLeft");
            var c = Vf(a, "borderRight");
            var d = Vf(a, "borderTop");
            a = Vf(a, "borderBottom");
            return new xf(d, c, a, b);
        }
        b = Bf(a, "borderLeftWidth");
        c = Bf(a, "borderRightWidth");
        d = Bf(a, "borderTopWidth");
        a = Bf(a, "borderBottomWidth");
        return new xf(parseFloat(d), parseFloat(c), parseFloat(a), parseFloat(b));
    }
    var Mf = /matrix\([0-9\.\-]+, [0-9\.\-]+, [0-9\.\-]+, [0-9\.\-]+, ([0-9\.\-]+)p?x?, ([0-9\.\-]+)p?x?\)/;
    var U = {
        ja: function (a, b) {
            if ((a = F(a)) && a.style) {
                a.style.display = b ? "" : "none";
                cc(a, "hid", !b);
            }
        },
        ra: function (a) {
            a = F(a);
            if (!a) {
                return p;
            } else {
                return a.style.display != "none" && !D(a, "hid");
            }
        },
        hc: function (a) {
            if ((a = F(a))) {
                if (U.ra(a)) {
                    a.style.display = "none";
                    A(a, "hid");
                } else {
                    a.style.display = "";
                    C(a, "hid");
                }
            }
        },
        setVisible: function (a, b) {
            if ((a = F(a))) {
                a.style.visibility = b ? "visible" : "hidden";
            }
        },
        Rf: function (a) {
            a = F(a);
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
        },
        show: function (a) {
            z(arguments, function (a) {
                U.ja(a, l);
            });
        },
        hide: function (a) {
            z(arguments, function (a) {
                U.ja(a, p);
            });
        },
        toggle: function (a) {
            z(arguments, U.hc);
        },
        Dj: function () {
            return document.body.getAttribute("dir") == "rtl";
        },
        Uf: function (a) {
            var b = document.body;
            if (b.style[a] != h) {
                return a;
            }
            a = a.charAt(0).toUpperCase() + a.substr(1);
            for (var c = ["Moz", "Webkit", "ms", "O"], d = 0; d < c.length; d++) {
                if (b.style[c[d] + a] != h) {
                    return c[d] + a;
                }
            }
        },
        om: function (a) {
            return U.Uf(a) != h;
        },
        setProperty: function (a, b, c) {
            if ((a = F(a)) && a.style) {
                if ((b = U.Uf(b))) {
                    a.style[b] = c;
                }
            }
        }
    };
    function Wf(a, b, c, d, e, f, k) {
        var m = "";
        if (a) {
            m += a + ":";
        }
        if (c) {
            m += "//";
            if (b) {
                m += b + "@";
            }
            m += c;
            if (d) {
                m += ":" + d;
            }
        }
        if (e) {
            m += e;
        }
        if (f) {
            m += "?" + f;
        }
        if (k) {
            m += "#" + k;
        }
        return m;
    }
    var Xf = RegExp(
        "^(?:([^:/?#.]+):)?(?://(?:([^/?#]*)@)?([^/#?]*?)(?::([0-9]+))?(?=[/#?]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#(.*))?$"
    );
    function Yf(a) {
        if (Zf) {
            Zf = p;
            var b = s.location;
            if (b) {
                var c = b.href;
                if (c && (c = $f(c)) && c != b.hostname) {
                    Zf = l;
                    g(Error());
                }
            }
        }
        return a.match(Xf);
    }
    var Zf = Dc;
    function $f(a) {
        return (a = Yf(a)[3] || n) && decodeURIComponent(a);
    }
    function ag() {
        var a = Yf(document.location.href);
        return Wf(a[1], a[2], a[3], a[4]);
    }
    function bg(a) {
        a = Yf(a);
        return Wf(n, n, n, n, a[5], a[6], a[7]);
    }
    function cg(a) {
        var b = a.indexOf("#");
        if (b < 0) {
            return a;
        } else {
            return a.substr(0, b);
        }
    }
    function dg(a) {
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
    function eg(a, b, c) {
        if (fa(b)) {
            for (var d = 0; d < b.length; d++) {
                eg(a, String(b[d]), c);
            }
        } else if (b != n) {
            c.push("&", a, b === "" ? "" : "=", mb(b));
        }
    }
    function fg(a, b, c) {
        Math.max(b.length - (c || 0), 0);
        for (c = c || 0; c < b.length; c += 2) {
            eg(b[c], b[c + 1], a);
        }
        return a;
    }
    function gg(a, b) {
        for (var c in b) {
            eg(c, b[c], a);
        }
        return a;
    }
    function hg(a, b) {
        return dg(arguments.length == 2 ? fg([a], arguments[1], 0) : fg([a], arguments, 1));
    }
    var ig = /#|$/;
    function jg(a, b) {
        var c = a.search(ig);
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
        return nb(a.substr(d, e - d));
    }
    function kg(a) {
        if (a.charAt(0) == "?") {
            a = a.substr(1);
        }
        a = a.split("&");
        var b = {};
        for (var c = 0, d = a.length; c < d; c++) {
            var e = a[c].split("=");
            if ((e.length == 1 && e[0]) || e.length == 2) {
                var f = nb(e[0] || "");
                var e = nb(e[1] || "");
                if (f in b) {
                    if (fa(b[f])) {
                        Sb(b[f], e);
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
    function lg(a) {
        if (a.indexOf("?") != -1) {
            a = (a || "").split("#")[0];
            a = a.split("?", 2);
            return kg(a.length > 1 ? a[1] : a[0]);
        } else {
            return {};
        }
    }
    function mg(a) {
        if (a.charAt(0) == "#") {
            a = a.charAt(1) == "!" ? a.substr(2) : a.substr(1);
        }
        return kg(a);
    }
    function ng(a) {
        a = gg([], a);
        a[0] = "";
        return a.join("");
    }
    function og(a, b) {
        return dg(gg([a], b));
    }
    var pg = $f;
    function qg(a, b) {
        var c = a.split("?", 2);
        a = c[0];
        var c = kg(c[1] || "");
        var d;
        for (d in b) {
            c[d] = b[d];
        }
        return og(a, c);
    }
    function rg(a) {
        a = sg(a);
        return tg(a) || ug(a);
    }
    function tg(a) {
        if (a === n) {
            return p;
        } else if (a[0] == "com" && a[1].match(/^youtube(?:-nocookie)?$/)) {
            return l;
        } else {
            return p;
        }
    }
    function ug(a) {
        if (a === n) {
            return p;
        } else if (a[1] == "google") {
            return l;
        } else if (a[2] == "google") {
            if (a[0] == "au" && a[1] == "com") {
                return l;
            } else if (a[0] == "uk" && a[1] == "co") {
                return l;
            } else {
                return p;
            }
        } else {
            return p;
        }
    }
    function sg(a) {
        a = pg(a);
        if (a === n) {
            return n;
        } else {
            return a.split(".").reverse();
        }
    }
    function vg(a) {
        a = a || {};
        this.url = a.url || "";
        this.urlV8 = a.url_v8 || "";
        this.urlV9As2 = a.url_v9as2 || "";
        this.args = a.args || oc(wg);
        this.assets = a.assets || {};
        this.attrs = a.attrs || oc(xg);
        this.params = a.params || oc(yg);
        this.minVersion = a.min_version || "8.0.0";
        this.fallback = a.fallback || n;
        this.fallbackMessage = a.fallbackMessage || n;
        this.html5 = !!a.html5;
        this.disable = a.disable || {};
    }
    var wg = {
        enablejsapi: 1
    };
    var xg = {};
    var yg = {
        allowscriptaccess: "always",
        allowfullscreen: "true",
        bgcolor: "#000000"
    };
    function zg(a) {
        if (!(a instanceof vg)) {
            a = new vg(a);
        }
        return a;
    }
    vg.prototype.Q = function () {
        var a = new vg();
        var b;
        for (b in this) {
            var c = this[b];
            if (da(c) == "object") {
                a[b] = oc(c);
            } else {
                a[b] = c;
            }
        }
        return a;
    };
    function Ag() {
        this.b = [];
        Bg(this);
    }
    ca(Ag);
    r = Ag.prototype;
    r.ya = 0;
    r.Fb = 0;
    r.Bc = 0;
    r.Sd = "";
    r.fb = 0;
    r.load = function (a) {
        if (this.fb >= 3) {
            a(this);
        } else {
            this.b.push(a);
        }
    };
    r.getVersion = function () {
        return [this.ya, this.Fb, this.Bc];
    };
    function Cg(a, b, c, d) {
        b = typeof b == "string" ? b.split(".") : [b, c, d];
        b[0] = parseInt(b[0], 10) || 0;
        b[1] = parseInt(b[1], 10) || 0;
        b[2] = parseInt(b[2], 10) || 0;
        return a.ya > b[0] || (a.ya == b[0] && a.Fb > b[1]) || (a.ya == b[0] && a.Fb == b[1] && a.Bc >= b[2]);
    }
    function Dg(a) {
        if (
            (a.Sd.indexOf("Gnash") > -1 && a.Sd.indexOf("AVM2") == -1) ||
            (a.ya == 9 && a.Fb == 1) ||
            (a.ya == 9 && a.Fb == 0 && a.Bc == 1)
        ) {
            return p;
        } else {
            return a.ya >= 9;
        }
    }
    function Eg(a) {
        if (navigator.userAgent.indexOf("Sony/COM2") > -1 && !Cg(a, 9, 1, 58)) {
            return p;
        } else {
            return l;
        }
    }
    function Bg(a) {
        if (a.fb < 3) {
            if (a.fb < 1) {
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
                a.Sd = c;
                c = b;
                a.ya = c[0];
                a.Fb = c[1];
                a.Bc = c[2];
                a.fb = 1;
                if (a.ya > 0) {
                    Fg(a);
                } else {
                    Bg(a);
                }
            } else if (a.fb < 2) {
                Gg(a);
            } else {
                Fg(a);
            }
        }
    }
    r.Vf = function (a) {
        if (a) {
            a = a.split(" ")[1].split(",");
            a = [parseInt(a[0], 10) || 0, parseInt(a[1], 10) || 0, parseInt(a[2], 10) || 0];
        } else {
            a = [0, 0, 0];
        }
        this.ya = a[0];
        this.Fb = a[1];
        this.Bc = a[2];
        this.fb = 2;
        if (this.ya > 0) {
            Fg(this);
        } else {
            Bg(this);
        }
    };
    function Fg(a) {
        if (a.fb < 3) {
            a.fb = 3;
            for (var b = 0, c = a.b.length; b < c; b++) {
                a.b[b](a);
            }
            a.b = [];
        }
    }
    function Gg(a) {
        function b() {
            if (c && "GetVariable" in c) {
                try {
                    d = c.GetVariable("$version");
                } catch (a) {
                    d = "";
                }
            }
            if (d || q >= 10) {
                if (e && f) {
                    e.removeChild(f);
                }
                m(d || "");
            } else {
                q++;
                P(b, 10);
            }
        }
        var c;
        var d;
        var e;
        var f;
        if (Be) {
            try {
                c = new ActiveXObject("ShockwaveFlash.ShockwaveFlash");
            } catch (k) {
                c = n;
            }
            if (!c) {
                a.Vf("");
            }
        } else {
            e = document.getElementsByTagName("body")[0];
            f = document.createElement("object");
            f.setAttribute("type", "application/x-shockwave-flash");
            c = e.appendChild(f);
        }
        var m = v(a.Vf, a);
        var q = 0;
        P(b, 0);
    }
    function Hg(a, b, c) {
        if ((a = F(a)) && b && c) {
            c = zg(c);
            var d = oc(c.attrs);
            d.tabindex = 0;
            var e = oc(c.params);
            e.flashvars = ng(c.args);
            if (Be) {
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
    function Ig(a, b) {
        a = F(a);
        b = zg(b);
        if (window != window.top) {
            var c = n;
            if (document.referrer) {
                c = document.referrer.substring(0, 128);
            }
            b.args.framer = c;
        }
        Jg(function (c) {
            if (Cg(c, b.minVersion) || L("IS_OPERA_MINI")) {
                c = (Dg(c) && b.url) || (Eg(c) && b.urlV9As2) || b.urlV8 || b.url;
                Hg(a, c, b);
            } else {
                Kg(a, b, c);
            }
        });
    }
    function Lg(a, b, c) {
        if (a) {
            a = zg(a);
            var d = !!b;
            var e = F(a.attrs.id);
            var f = e ? e.parentNode : n;
            if (!e || !f) {
                P(function () {
                    Lg(a, b, c);
                }, 50);
            } else {
                if (window != window.top) {
                    var k = n;
                    if (document.referrer) {
                        var m = document.referrer.substring(0, 128);
                        if (!rg(m)) {
                            k = m;
                        }
                    } else {
                        k = "unknown";
                    }
                    if (k) {
                        d = l;
                        a.args.framer = k;
                    }
                }
                Jg(function (b) {
                    if (Cg(b, a.minVersion) || L("IS_OPERA_MINI")) {
                        var k = (Dg(b) && a.url) || (Eg(b) && a.urlV9As2) || a.urlV8 || a.url;
                        var m = "";
                        if (!(navigator.userAgent.indexOf("Sony/COM2") > -1)) {
                            m = e.getAttribute("src") || e.movie;
                        }
                        if (m != k || d) {
                            Hg(f, k, a);
                        }
                        if (wc ? !Cg(b, 11, 2) : vc ? !Cg(b, 11, 3) : !Dg(b)) {
                            b = F("flash10-promo-div");
                            k = tf(of.getInstance(), wf.Qf);
                            if (b && !k) {
                                U.show(b);
                            }
                        }
                    } else {
                        Kg(f, a, b);
                    }
                    if (c) {
                        c();
                    }
                });
            }
        }
    }
    function Kg(a, b, c) {
        if (c.ya == 0 && b.fallback) {
            b.fallback();
        } else if (c.ya == 0 && b.fallbackMessage) {
            b.fallbackMessage();
        } else {
            a.innerHTML =
                '<div id="flash-upgrade">' +
                ze(
                    "FLASH_UPGRADE",
                    h,
                    'You need to upgrade your Adobe Flash Player to watchthis video. <br> <a href="http://get.adobe.com/flashplayer/">Download it from Adobe.</a>'
                ) +
                "</div>";
        }
    }
    function Jg(a) {
        Ag.getInstance().load(function (b) {
            of.getInstance().set("fv", b.getVersion().join("."));
            vf();
            a(b);
        });
    }
    function Mg() {}
    Mg.prototype.F = p;
    Mg.prototype.dispose = function () {
        if (!this.F) {
            this.F = l;
            this.T();
        }
    };
    function Ng(a, b) {
        if (!a.ka) {
            a.ka = [];
        }
        a.ka.push(v(b, h));
    }
    Mg.prototype.T = function () {
        if (this.ka) {
            while (this.ka.length) {
                this.ka.shift()();
            }
        }
    };
    function Og(a) {
        if (a && typeof a.dispose == "function") {
            a.dispose();
        }
    }
    function Pg() {
        this.$ = [];
        this.xa = {};
    }
    y(Pg, Mg);
    r = Pg.prototype;
    r.wf = 1;
    r.Zc = 0;
    r.ga = function (a, b, c) {
        var d = this.xa[a];
        if (!d) {
            d = this.xa[a] = [];
        }
        var e = this.wf;
        this.$[e] = a;
        this.$[e + 1] = b;
        this.$[e + 2] = c;
        this.wf = e + 3;
        d.push(e);
        return e;
    };
    r.Sa = function (a, b, c) {
        if ((a = this.xa[a])) {
            var d = this.$;
            if (
                (a = Ib(a, function (a) {
                    return d[a + 1] == b && d[a + 2] == c;
                }))
            ) {
                return this.Yc(a);
            }
        }
        return p;
    };
    r.Yc = function (a) {
        if (this.Zc != 0) {
            if (!this.b) {
                this.b = [];
            }
            this.b.push(a);
            return p;
        }
        var b = this.$[a];
        if (b) {
            var c = this.xa[b];
            if (c) {
                Ob(c, a);
            }
            delete this.$[a];
            delete this.$[a + 1];
            delete this.$[a + 2];
        }
        return !!b;
    };
    r.L = function (a, b) {
        var c = this.xa[a];
        if (c) {
            this.Zc++;
            var d = Ub(arguments, 1);
            for (var e = 0, f = c.length; e < f; e++) {
                var k = c[e];
                this.$[k + 1].apply(this.$[k + 2], d);
            }
            this.Zc--;
            if (this.b && this.Zc == 0) {
                while ((c = this.b.pop())) {
                    this.Yc(c);
                }
            }
            return e != 0;
        }
        return p;
    };
    r.clear = function (a) {
        if (a) {
            var b = this.xa[a];
            if (b) {
                z(b, this.Yc, this);
                delete this.xa[a];
            }
        } else {
            this.$.length = 0;
            this.xa = {};
        }
    };
    r.Gb = function (a) {
        if (a) {
            var b = this.xa[a];
            if (b) {
                return b.length;
            } else {
                return 0;
            }
        }
        a = 0;
        for (b in this.xa) {
            a += this.Gb(b);
        }
        return a;
    };
    r.T = function () {
        Pg.V.T.call(this);
        delete this.$;
        delete this.xa;
        delete this.b;
    };
    var Qg = t("yt.pubsub.instance_") || new Pg();
    Pg.prototype.subscribe = Pg.prototype.ga;
    Pg.prototype.unsubscribeByKey = Pg.prototype.Yc;
    Pg.prototype.publish = Pg.prototype.L;
    Pg.prototype.clear = Pg.prototype.clear;
    x("yt.pubsub.instance_", Qg);
    function V(a, b, c) {
        var d = t("yt.pubsub.instance_");
        if (d) {
            return d.subscribe(
                a,
                function () {
                    var a = arguments;
                    P(function () {
                        b.apply(c || s, a);
                    }, 0);
                },
                c
            );
        } else {
            return 0;
        }
    }
    function Rg(a) {
        var b = t("yt.pubsub.instance_");
        if (b) {
            if (typeof a == "number") {
                a = [a];
            } else if (typeof a == "string") {
                a = [parseInt(a, 10)];
            }
            z(a, function (a) {
                b.unsubscribeByKey(a);
            });
        }
    }
    function W(a, b) {
        var c = t("yt.pubsub.instance_");
        if (c) {
            return c.publish.apply(c, arguments);
        } else {
            return p;
        }
    }
    var Sg;
    function Tg(a, b, c) {
        this.e = a;
        if (Ug) {
            this.j = b;
        }
        this.B = c || window;
        this.g = this.B.location;
        this.H = this.g.href.split("#")[0];
        this.F = v(this.N, this);
    }
    var Vg = (E && document.documentMode >= 8) || (Cc && Qc("1.9.2")) || (Dc && Qc("532.1"));
    var Ug = E && !Vg;
    Tg.prototype.setEnabled = function (a, b) {
        if (this.i) {
            $e(this.i);
            delete this.i;
        }
        if (this.k) {
            xe(this.k);
            delete this.k;
        }
        if (a) {
            this.b = Wg(this);
            if (Ug) {
                var c = this.j.contentWindow.document.body;
                if (!c || !c.innerHTML) {
                    Xg(this, this.b);
                }
            }
            if (!b) {
                this.e(this.b);
            }
            if (Vg) {
                this.i = S(this.B, "hashchange", this.F);
            } else {
                this.k = ve(this.F, 200);
            }
        }
    };
    Tg.prototype.N = function () {
        if (Ug) {
            var a;
            a = (a = this.j.contentWindow.document.body) ? nb(a.innerHTML.substring(1)) : "";
            if (a != this.b) {
                this.b = a;
                Yg(this, a);
                this.e(a);
            } else {
                a = Wg(this);
                if (a != this.b) {
                    this.b = a;
                    Xg(this, a);
                    this.e(a);
                }
            }
        } else {
            a = Wg(this);
            if (a != this.b) {
                this.b = a;
                this.e(a);
            }
        }
    };
    function Wg(a) {
        a = a.g.href;
        var b = a.indexOf("#");
        if (b < 0) {
            return "";
        } else {
            return a.substring(b + 1);
        }
    }
    function Yg(a, b) {
        var c = a.H + "#" + b;
        var d = a.g.href;
        if (d != c && d + "#" != c) {
            a.g.href = c;
        }
    }
    function Xg(a, b) {
        var c = a.j.contentWindow.document;
        var d = "#" + mb(b);
        if ((c.body ? c.body.innerHTML : "") != d) {
            d = ["<title>", ob(window.document.title || ""), "</title><body>", d, "</body>"];
            c.open("text/html");
            c.write(d.join(""));
            c.close();
        }
    }
    Tg.prototype.add = function (a, b, c) {
        this.b = "" + a;
        if (Ug) {
            Xg(this, a);
        }
        Yg(this, a);
        if (!c) {
            this.e(this.b);
        }
    };
    function Zg() {
        this.b = w();
    }
    new Zg();
    Zg.prototype.set = function (a) {
        this.b = a;
    };
    Zg.prototype.get = function () {
        return this.b;
    };
    function $g() {}
    function ah(a, b) {
        this.g = a;
        this.i = b || window;
        this.e = this.i.location;
        this.F = v(this.B, this);
    }
    var bh = !!window.history.pushState && (!Dc || (Dc && Qc("534.11")));
    ah.prototype.setEnabled = function (a, b) {
        if (this.j) {
            $e(this.j);
            delete this.j;
        }
        if (this.k) {
            xe(this.k);
            delete this.k;
        }
        if (a && bh) {
            this.b = this.e.href;
            if (!b) {
                this.g(this.b);
            }
            this.j = S(this.i, "popstate", this.F);
        }
    };
    ah.prototype.B = function (a) {
        var b = this.e.href;
        if ((a = a.state) || b != this.b) {
            this.b = b;
            this.g(b, a);
        }
    };
    ah.prototype.add = function (a, b, c) {
        if (a || b) {
            a = a || this.e.href;
            this.i.history.pushState(b, "", a);
            this.b = a;
            if (!c) {
                this.g(a, b);
            }
        }
    };
    ah.prototype.replace = function (a, b, c) {
        if (a || b) {
            a = a || this.e.href;
            this.i.history.replaceState(b, "", a);
            this.b = a;
            if (!c) {
                this.g(a, b);
            }
        }
    };
    function ch(a) {
        a = a || "hash";
        var b = t("yt.history.instance_");
        if (!b) {
            if (a == "state") {
                b = new ah(dh);
                ah.prototype.setEnabled = ah.prototype.setEnabled;
                ah.prototype.add = ah.prototype.add;
                ah.prototype.replace = ah.prototype.replace;
            } else {
                b = new Tg(dh, F("legacy-history-iframe"));
                Tg.prototype.setEnabled = Tg.prototype.setEnabled;
                Tg.prototype.add = Tg.prototype.add;
                Tg.prototype.replace = Tg.prototype.add;
            }
            Sg = b;
            x("yt.history.instance_", Sg);
        }
        return b;
    }
    function dh(a, b) {
        W("navigate", a, b);
    }
    function eh(a) {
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
    function fh(a) {
        return eval("(" + a + ")");
    }
    function gh(a) {
        return hh(new ih(h), a);
    }
    function ih(a) {
        this.b = a;
    }
    function hh(a, b) {
        var c = [];
        jh(a, b, c);
        return c.join("");
    }
    function jh(a, b, c) {
        switch (typeof b) {
            case "string":
                kh(b, c);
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
                        jh(a, a.b ? a.b.call(b, String(f), e) : e, c);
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
                            kh(f, c);
                            c.push(":");
                            jh(a, a.b ? a.b.call(b, f, e) : e, c);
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
    var lh = {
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
    var mh = /\uffff/.test("￿") ? /[\\\"\x00-\x1f\x7f-\uffff]/g : /[\\\"\x00-\x1f\x7f-\xff]/g;
    function kh(a, b) {
        b.push(
            '"',
            a.replace(mh, function (a) {
                if (a in lh) {
                    return lh[a];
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
                return (lh[a] = e + b.toString(16));
            }),
            '"'
        );
    }
    var nh = n;
    if (typeof XMLHttpRequest != "undefined") {
        nh = function () {
            return new XMLHttpRequest();
        };
    } else if (typeof ActiveXObject != "undefined") {
        nh = function () {
            return new ActiveXObject("Microsoft.XMLHTTP");
        };
    }
    function oh(a) {
        switch (a && "status" in a ? a.status : -1) {
            case 0:
            case 200:
            case 204:
            case 304:
                return l;
            default:
                return p;
        }
    }
    function ph(a, b, c, d, e, f, k) {
        var m = nh && nh();
        if ("open" in m) {
            m.onreadystatechange = function () {
                if ((m && "readyState" in m ? m.readyState : 0) == 4 && b) {
                    b(m);
                }
            };
            c = (c || "GET").toUpperCase();
            d = d || "";
            m.open(c, a, l);
            if (f) {
                m.responseType = f;
            }
            if (k) {
                m.withCredentials = l;
            }
            a = c == "POST";
            if (e) {
                for (var q in e) {
                    m.setRequestHeader(q, e[q]);
                    if (q.toLowerCase() == "content-type") {
                        a = p;
                    }
                }
            }
            if (a) {
                m.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
            }
            m.send(d);
            return m;
        }
    }
    function X(a, b) {
        var c = b.format || "JSON";
        if (b.Qc) {
            a =
                document.location.protocol +
                "//" +
                document.location.hostname +
                (document.location.port ? ":" + document.location.port : "") +
                a;
        }
        var d = b.M;
        if (d) {
            a = qg(a, d);
        }
        var e = b.lc || "";
        if ((d = b.K)) {
            e = kg(e);
            qc(e, d);
            e = ng(e);
        }
        var f = p;
        var k;
        var m = ph(
            a,
            function (a) {
                if (!f) {
                    f = l;
                    if (k) {
                        we(k);
                    }
                    var d = oh(a);
                    var e = n;
                    if (d || (a.status >= 400 && a.status < 500)) {
                        e = qh(c, a);
                    }
                    if (d) {
                        t: {
                            switch (c) {
                                case "XML":
                                    d = parseInt(e && e.return_code, 10) == 0;
                                    break t;
                                case "RAW":
                                    d = l;
                                    break t;
                            }
                            d = !!e;
                        }
                    }
                    var e = e || {};
                    var m = b.S || s;
                    if (d) {
                        if (b.C) {
                            b.C.call(m, a, e);
                        }
                    } else if (b.onError) {
                        b.onError.call(m, a, e);
                    }
                    if (b.Ba) {
                        b.Ba.call(m, a, e);
                    }
                }
            },
            b.method,
            e,
            b.headers,
            b.responseType,
            b.withCredentials
        );
        if (b.Jd && b.timeout > 0) {
            k = P(function () {
                if (!f) {
                    f = l;
                    m.abort();
                    we(k);
                    b.Jd.call(b.S || s, m);
                }
            }, b.timeout);
        }
    }
    function rh(a, b) {
        var c = b || {};
        c.method = a.method.toUpperCase();
        if (c.method == "POST") {
            c.lc = Sd(a);
        } else {
            var d = new Pd();
            Td(a, d, Wd);
            Qd(d);
            var e = {};
            for (var f = 0; f < d.b.length; f++) {
                var k = d.b[f];
                e[k] = d.e[k];
            }
            d = c.M || {};
            qc(d, e);
            c.M = d;
        }
        X(a.action, c);
    }
    function qh(a, b) {
        var c = n;
        switch (a) {
            case "JSON":
                var d = b.responseText;
                var e = b.getResponseHeader("Content-Type") || "";
                if (d && e.indexOf("json") >= 0) {
                    c = fh(d);
                }
                break;
            case "XML":
                if ((d = (d = b.responseXML) ? sh(d) : n)) {
                    c = {};
                    z(d.getElementsByTagName("*"), function (a) {
                        c[a.tagName] = th(a);
                    });
                }
        }
        return c;
    }
    function uh(a, b) {
        var c = b.onComplete || n;
        var d = b.onException || n;
        var e = b.onError || n;
        var f = b.update || n;
        var k = b.json || p;
        return ph(
            a,
            function (a) {
                if (oh(a)) {
                    var b = a.responseXML;
                    var B = b ? sh(b) : n;
                    var b = !!b && !!B;
                    var I;
                    var M;
                    if (b && ((I = vh(B, "return_code")), (M = vh(B, "html_content")), I == 0)) {
                        if (f && M) {
                            F(f).innerHTML = M;
                        }
                        var O = vh(B, "js_content");
                        if (O) {
                            var $ = document.createElement("script");
                            $.text = O;
                            document.getElementsByTagName("head")[0].appendChild($);
                        }
                    }
                    if (c) {
                        if (b) {
                            b = vh(B, "redirect_on_success");
                            if (I && b) {
                                window.location = b;
                            } else {
                                if ((B = vh(B, I == 0 ? "success_message" : "error_message"))) {
                                    alert(B);
                                }
                                a = k ? eval("(" + M + ")") : a;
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
    function sh(a) {
        if (!a) {
            return n;
        } else if ((a = ("responseXML" in a ? a.responseXML : a).getElementsByTagName("root")) && a.length > 0) {
            return a[0];
        } else {
            return n;
        }
    }
    function vh(a, b) {
        if (!a) {
            return n;
        }
        var c = a.getElementsByTagName(b);
        if (c && c.length > 0) {
            return th(c[0]);
        } else {
            return n;
        }
    }
    function th(a) {
        var b = "";
        z(a.childNodes, function (a) {
            b += a.nodeValue;
        });
        return b;
    }
    var wh = {
        html5_ajax: "action_get_html5_token",
        watch_actions_ajax: "action_get_watch_actions_token",
        addto_ajax: "action_get_wl_token"
    };
    var xh = {
        html5_ajax: "html5_ajax_token",
        watch_actions_ajax: "watch_actions_ajax_token",
        addto_ajax: "addto_ajax_token"
    };
    function yh(a, b) {
        if (N("watch_actions_ajax")) {
            if (a) {
                window.setTimeout(a, 0);
            }
        } else {
            var c = ag() + "/token_ajax";
            var d = {};
            d[wh.watch_actions_ajax] = 1;
            X(c, {
                format: "RAW",
                method: "GET",
                M: d,
                Ba: function (c) {
                    var d = kg(c.responseText);
                    var k = d[xh.watch_actions_ajax];
                    if (k) {
                        te("watch_actions_ajax", k);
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
    var zh = {};
    var Ah = {};
    function Bh(a, b, c) {
        a = F(a);
        c = c || ka(a);
        if (!(c in zh)) {
            zh[c] = [];
        }
        zh[c].push([a, b]);
        Ah[c] = p;
        return c;
    }
    function Ch(a, b) {
        a = F(a);
        var c = b || ka(a);
        var d = zh[c];
        if (d) {
            zh[c] = Eb(d, function (b) {
                return b[0] != a;
            });
        }
    }
    function Dh(a) {
        if (a in zh && !Ah[a]) {
            z(zh[a], function (a) {
                var c = a[0];
                a = a[1];
                if (c && c.tagName == "IMG") {
                    c.onload = "";
                    c.src = a;
                }
            });
            zh[a] = [];
            Ah[a] = l;
        }
    }
    function Eh(a, b) {
        var c;
        c = a.indexOf("jsbin/");
        c = c >= 0 ? c + 6 : c;
        var d = a.indexOf("-vfl");
        var d = d >= 0 ? d : a.indexOf(".js");
        c = c >= 0 && d >= 0 ? a.substring(c, d).replace(Fh, "") : "";
        return K.A.scripts.load(a, b, c);
    }
    var Fh = /[^a-zA-Z0-9_-]/g;
    function Gh(a) {
        return K.A.styles.load(a);
    }
    var Hh;
    var Ih;
    var Jh;
    var Kh;
    var Lh;
    var Mh;
    var Nh;
    Nh = Mh = Lh = Kh = Jh = Ih = Hh = p;
    var Oh = xc();
    if (Oh) {
        if (Oh.indexOf("Firefox") != -1) {
            Hh = l;
        } else if (Oh.indexOf("Camino") != -1) {
            Ih = l;
        } else if (Oh.indexOf("iPhone") != -1 || Oh.indexOf("iPod") != -1) {
            Jh = l;
        } else if (Oh.indexOf("iPad") != -1) {
            Kh = l;
        } else if (Oh.indexOf("Android") != -1) {
            Lh = l;
        } else if (Oh.indexOf("Chrome") != -1) {
            Mh = l;
        } else if (Oh.indexOf("Safari") != -1) {
            Nh = l;
        }
    }
    var Ph = Hh;
    var Qh = Ih;
    var Rh = Jh;
    var Sh = Kh;
    var Th = Lh;
    var Uh = Mh;
    var Vh = Nh;
    function Wh() {
        var a = xc();
        if (!a ? 0 : a.toLowerCase().indexOf("android 2.2") >= 0) {
            return l;
        }
        a = t("yt.player.utils.videoElement_");
        if (!a) {
            a = document.createElement("video");
            x("yt.player.utils.videoElement_", a);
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
    function Xh(a, b) {
        var c;
        if (a instanceof Xh) {
            this.Bb = ea(b) ? b : a.Bb;
            Yh(this, a.Tb);
            this.Xc = a.Xc;
            Zh(this, a.Sb);
            $h(this, a.uc);
            this.vc = a.vc;
            ai(this, a.b.Q());
            this.Wc = a.Wc;
        } else if (a && (c = Yf(String(a)))) {
            this.Bb = !!b;
            Yh(this, c[1] || "", l);
            var d = c[2] || "";
            this.Xc = d ? decodeURIComponent(d) : "";
            Zh(this, c[3] || "", l);
            $h(this, c[4]);
            this.vc = (d = c[5] || "") ? decodeURIComponent(d) : "";
            ai(this, c[6] || "", l);
            this.Wc = (c = c[7] || "") ? decodeURIComponent(c) : "";
        } else {
            this.Bb = !!b;
            this.b = new bi(n, 0, this.Bb);
        }
    }
    r = Xh.prototype;
    r.Tb = "";
    r.Xc = "";
    r.Sb = "";
    r.uc = n;
    r.vc = "";
    r.Wc = "";
    r.Bb = p;
    r.toString = function () {
        var a = [];
        var b = this.Tb;
        if (b) {
            a.push(ci(b, di), ":");
        }
        if ((b = this.Sb)) {
            a.push("//");
            var c = this.Xc;
            if (c) {
                a.push(ci(c, di), "@");
            }
            a.push(mb(b));
            b = this.uc;
            if (b != n) {
                a.push(":", String(b));
            }
        }
        if ((b = this.vc)) {
            if (this.Sb && b.charAt(0) != "/") {
                a.push("/");
            }
            a.push(ci(b, b.charAt(0) == "/" ? ei : fi));
        }
        if ((b = this.b.toString())) {
            a.push("?", b);
        }
        if ((b = this.Wc)) {
            a.push("#", ci(b, gi));
        }
        return a.join("");
    };
    r.Q = function () {
        return new Xh(this);
    };
    function Yh(a, b, c) {
        a.Tb = c ? (b ? decodeURIComponent(b) : "") : b;
        if (a.Tb) {
            a.Tb = a.Tb.replace(/:$/, "");
        }
    }
    function Zh(a, b, c) {
        a.Sb = c ? (b ? decodeURIComponent(b) : "") : b;
    }
    function $h(a, b) {
        if (b) {
            b = Number(b);
            if (isNaN(b) || b < 0) {
                g(Error("Bad port number " + b));
            }
            a.uc = b;
        } else {
            a.uc = n;
        }
    }
    function ai(a, b, c) {
        if (b instanceof bi) {
            a.b = b;
            hi(a.b, a.Bb);
        } else {
            if (!c) {
                b = ci(b, ii);
            }
            a.b = new bi(b, 0, a.Bb);
        }
    }
    function ji(a, b, c) {
        a.b.set(b, c);
    }
    function ki(a, b, c) {
        if (!fa(c)) {
            c = [String(c)];
        }
        li(a.b, b, c);
    }
    function mi(a) {
        ji(
            a,
            "zx",
            Math.floor(Math.random() * 2147483648).toString(36) +
                Math.abs(Math.floor(Math.random() * 2147483648) ^ w()).toString(36)
        );
        return a;
    }
    function ni(a, b, c, d) {
        var e = new Xh(n, h);
        if (a) {
            Yh(e, a);
        }
        if (b) {
            Zh(e, b);
        }
        if (c) {
            $h(e, c);
        }
        if (d) {
            e.vc = d;
        }
        return e;
    }
    function ci(a, b) {
        if (u(a)) {
            return encodeURI(a).replace(b, oi);
        } else {
            return n;
        }
    }
    function oi(a) {
        a = a.charCodeAt(0);
        return "%" + ((a >> 4) & 15).toString(16) + (a & 15).toString(16);
    }
    var di = /[#\/\?@]/g;
    var fi = /[\#\?:]/g;
    var ei = /[\#\?]/g;
    var ii = /[\#\?@]/g;
    var gi = /#/g;
    function bi(a, b, c) {
        this.b = a || n;
        this.e = !!c;
    }
    function pi(a) {
        if (!a.ba && ((a.ba = new Pd()), (a.P = 0), a.b)) {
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
                e = nb(e);
                e = qi(a, e);
                a.add(e, f ? nb(f) : "");
            }
        }
    }
    r = bi.prototype;
    r.ba = n;
    r.P = n;
    r.Gb = function () {
        pi(this);
        return this.P;
    };
    r.add = function (a, b) {
        pi(this);
        this.b = n;
        a = qi(this, a);
        var c = this.ba.get(a);
        if (!c) {
            this.ba.set(a, (c = []));
        }
        c.push(b);
        this.P++;
        return this;
    };
    r.remove = function (a) {
        pi(this);
        a = qi(this, a);
        if (Rd(this.ba.e, a)) {
            this.b = n;
            this.P -= this.ba.get(a).length;
            return this.ba.remove(a);
        } else {
            return p;
        }
    };
    r.clear = function () {
        this.ba = this.b = n;
        this.P = 0;
    };
    function ri(a, b) {
        pi(a);
        b = qi(a, b);
        return Rd(a.ba.e, b);
    }
    r.$a = function () {
        pi(this);
        var a = this.ba.La();
        for (var b = this.ba.$a(), c = [], d = 0; d < b.length; d++) {
            for (var e = a[d], f = 0; f < e.length; f++) {
                c.push(b[d]);
            }
        }
        return c;
    };
    r.La = function (a) {
        pi(this);
        var b = [];
        if (a) {
            if (ri(this, a)) {
                b = Qb(b, this.ba.get(qi(this, a)));
            }
        } else {
            a = this.ba.La();
            for (var c = 0; c < a.length; c++) {
                b = Qb(b, a[c]);
            }
        }
        return b;
    };
    r.set = function (a, b) {
        pi(this);
        this.b = n;
        a = qi(this, a);
        if (ri(this, a)) {
            this.P -= this.ba.get(a).length;
        }
        this.ba.set(a, [b]);
        this.P++;
        return this;
    };
    r.get = function (a, b) {
        var c = a ? this.La(a) : [];
        if (c.length > 0) {
            return String(c[0]);
        } else {
            return b;
        }
    };
    function li(a, b, c) {
        a.remove(b);
        if (c.length > 0) {
            a.b = n;
            a.ba.set(qi(a, b), Rb(c));
            a.P += c.length;
        }
    }
    r.toString = function () {
        if (this.b) {
            return this.b;
        }
        if (!this.ba) {
            return "";
        }
        var a = [];
        for (var b = this.ba.$a(), c = 0; c < b.length; c++) {
            for (var d = b[c], e = mb(d), d = this.La(d), f = 0; f < d.length; f++) {
                var k = e;
                if (d[f] !== "") {
                    k += "=" + mb(d[f]);
                }
                a.push(k);
            }
        }
        return (this.b = a.join("&"));
    };
    r.Q = function () {
        var a = new bi();
        a.b = this.b;
        if (this.ba) {
            a.ba = this.ba.Q();
            a.P = this.P;
        }
        return a;
    };
    function qi(a, b) {
        var c = String(b);
        if (a.e) {
            c = c.toLowerCase();
        }
        return c;
    }
    function hi(a, b) {
        if (b && !a.e) {
            pi(a);
            a.b = n;
            Od(
                a.ba,
                function (a, b) {
                    var e = b.toLowerCase();
                    if (b != e) {
                        this.remove(b);
                        li(this, e, a);
                    }
                },
                a
            );
        }
        a.e = b;
    }
    function si() {}
    function ti() {}
    y(ti, si);
    ti.prototype.Gb = function () {
        var a = 0;
        Ld(this.Db(l), function () {
            a++;
        });
        return a;
    };
    ti.prototype.clear = function () {
        var a = Md(this.Db(l));
        var b = this;
        z(a, function (a) {
            b.remove(a);
        });
    };
    function ui(a) {
        this.R = a;
    }
    y(ui, ti);
    r = ui.prototype;
    r.isAvailable = function () {
        if (!this.R) {
            return p;
        }
        try {
            this.R.setItem("__sak", "1");
            this.R.removeItem("__sak");
            return l;
        } catch (a) {
            return p;
        }
    };
    r.set = function (a, b) {
        try {
            this.R.setItem(a, b);
        } catch (c) {
            if (this.R.length == 0) {
                g("Storage mechanism: Storage disabled");
            }
            g("Storage mechanism: Quota exceeded");
        }
    };
    r.get = function (a) {
        a = this.R.getItem(a);
        if (!u(a) && a !== n) {
            g("Storage mechanism: Invalid value was encountered");
        }
        return a;
    };
    r.remove = function (a) {
        this.R.removeItem(a);
    };
    r.Gb = function () {
        return this.R.length;
    };
    r.Db = function (a) {
        var b = 0;
        var c = this.R;
        var d = new Jd();
        d.b = function () {
            if (b >= c.length) {
                g(Id);
            }
            var d;
            d = c.key(b++);
            if (a) {
                return d;
            }
            d = c.getItem(d);
            if (!u(d)) {
                g("Storage mechanism: Invalid value was encountered");
            }
            return d;
        };
        return d;
    };
    r.clear = function () {
        this.R.clear();
    };
    r.key = function (a) {
        return this.R.key(a);
    };
    function vi() {
        var a = n;
        try {
            a = window.localStorage || n;
        } catch (b) {}
        this.R = a;
    }
    y(vi, ui);
    function wi() {
        var a = n;
        try {
            a = window.sessionStorage || n;
        } catch (b) {}
        this.R = a;
    }
    y(wi, ui);
    function xi(a) {
        this.hb = a;
        this.Gf = new ih();
    }
    r = xi.prototype;
    r.hb = n;
    r.Gf = n;
    r.set = function (a, b) {
        if (ea(b)) {
            this.hb.set(a, hh(this.Gf, b));
        } else {
            this.hb.remove(a);
        }
    };
    r.get = function (a) {
        var b;
        try {
            b = this.hb.get(a);
        } catch (c) {
            return;
        }
        if (b !== n) {
            try {
                return eh(b);
            } catch (d) {
                g("Storage: Invalid value was encountered");
            }
        }
    };
    r.remove = function (a) {
        this.hb.remove(a);
    };
    function yi(a) {
        xi.call(this, a);
    }
    y(yi, xi);
    function zi(a) {
        this.data = a;
    }
    function Ai(a) {
        if (!ea(a) || a instanceof zi) {
            return a;
        } else {
            return new zi(a);
        }
    }
    function Bi(a) {
        a = a.data;
        if (!ea(a)) {
            g("Storage: Invalid value was encountered");
        }
        return a;
    }
    yi.prototype.set = function (a, b) {
        yi.V.set.call(this, a, Ai(b));
    };
    yi.prototype.b = function (a) {
        a = yi.V.get.call(this, a);
        if (!ea(a) || a instanceof Object) {
            return a;
        }
        g("Storage: Invalid value was encountered");
    };
    yi.prototype.get = function (a) {
        a = this.b(a);
        if (!a) {
            return h;
        } else {
            return Bi(a);
        }
    };
    function Ci(a) {
        xi.call(this, a);
    }
    y(Ci, yi);
    function Di(a) {
        var b = a.creation;
        a = a.expiration;
        return (!!a && a < w()) || (!!b && b > w());
    }
    Ci.prototype.set = function (a, b, c) {
        if ((b = Ai(b))) {
            if (c) {
                if (c < w()) {
                    Ci.prototype.remove.call(this, a);
                    return;
                }
                b.expiration = c;
            }
            b.creation = w();
        }
        Ci.V.set.call(this, a, b);
    };
    Ci.prototype.b = function (a, b) {
        var c = Ci.V.b.call(this, a);
        if (c) {
            if (!b && Di(c)) {
                Ci.prototype.remove.call(this, a);
            } else {
                return c;
            }
        }
    };
    function Ei(a) {
        xi.call(this, a);
    }
    y(Ei, Ci);
    Ei.prototype.Rd = function (a) {
        var b = this;
        var c = [];
        Ld(this.hb.Db(l), function (d) {
            var e;
            try {
                e = Ei.prototype.b.call(b, d, l);
            } catch (f) {
                if (f == "Storage: Invalid value was encountered") {
                    if (a) {
                        c.push(d);
                    }
                    return;
                }
                g(f);
            }
            if (Di(e)) {
                c.push(d);
            } else if (a) {
                try {
                    Bi(e);
                } catch (k) {
                    if (k == "Storage: Invalid value was encountered") {
                        c.push(d);
                    } else {
                        g(k);
                    }
                }
            }
        });
        z(c, function (a) {
            Ei.prototype.remove.call(b, a);
        });
    };
    function Fi(a, b, c) {
        var d = c && c > 0 ? c : 0;
        c = d ? w() + d * 1000 : 0;
        if ((d = d ? Gi : Hi)) {
            if (!u(b)) {
                b = JSON.stringify(b, h);
            }
            try {
                d.set(a, b, c);
            } catch (e) {
                d.remove(a);
            }
        }
    }
    function Ii(a) {
        if (!Hi && !Gi) {
            return n;
        }
        var b;
        try {
            b = Hi.get(a);
            b = u(b) ? b : Gi.get(a);
        } catch (c) {
            return n;
        }
        if (!u(b)) {
            return n;
        }
        try {
            b = JSON.parse(b, h);
        } catch (d) {}
        return b;
    }
    function Ji() {
        if (Gi) {
            Gi.Rd();
        }
    }
    var Gi = new Ei(new vi());
    if (!Gi.hb.isAvailable()) {
        Gi = n;
    }
    var Hi = new Ei(new wi());
    if (!Hi.hb.isAvailable()) {
        Hi = n;
    }
    function Ki(a) {
        if (a) {
            this.name = a.name;
            this.Oa = a.screenId;
            this.Ma = a.loungeToken;
            this.Ea = a.dialId || "";
        }
    }
    r = Ki.prototype;
    r.name = "";
    r.Oa = "";
    r.Ma = "";
    r.Ea = "";
    r.Sf = function () {
        return {
            key: this.Oa,
            name: this.name
        };
    };
    function Li(a) {
        return {
            name: a.name,
            screenId: a.Oa,
            loungeToken: a.Ma,
            dialId: a.Ea
        };
    }
    function Mi(a) {
        if (a) {
            this.id = a.id || "";
            this.name = a.name || "";
            this.status = a.status || "UNKNOWN";
        }
    }
    Mi.prototype.id = "";
    Mi.prototype.name = "";
    Mi.prototype.status = "UNKNOWN";
    Mi.prototype.Sf = function () {
        return {
            key: this.id,
            name: this.name
        };
    };
    function Ni() {
        return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (a) {
            var b = (Math.random() * 16) | 0;
            return (a == "x" ? b : (b & 3) | 8).toString(16);
        });
    }
    function Oi(a, b) {
        return Ib(a, function (a) {
            return a.key == b;
        });
    }
    function Pi(a) {
        return Fb(a, function (a) {
            return a.Sf();
        });
    }
    function Qi(a) {
        return Fb(a, function (a) {
            return {
                id: a.id,
                name: a.name,
                status: a.status
            };
        });
    }
    function Ri(a) {
        return Fb(a, function (a) {
            return new Mi(a);
        });
    }
    function Si(a, b) {
        if (!a && !b) {
            return l;
        } else if (!a || !b) {
            return p;
        } else {
            return a.id == b.id && a.name == b.name;
        }
    }
    function Ti(a, b) {
        return Ib(a, function (a) {
            return a.id == b;
        });
    }
    function Ui(a) {
        return Fb(a, function (a) {
            return Li(a);
        });
    }
    function Vi(a) {
        return Fb(a, function (a) {
            return new Ki(a);
        });
    }
    function Wi(a, b) {
        if (!a && !b) {
            return l;
        } else if (!a || !b) {
            return p;
        } else {
            return a.Oa == b.Oa;
        }
    }
    function Xi(a, b) {
        if (!a && !b) {
            return l;
        } else if (!a || !b) {
            return p;
        } else {
            return a.Oa == b.Oa && a.Ma == b.Ma && a.name == b.name && a.Ea == b.Ea;
        }
    }
    function Yi(a, b) {
        return Ib(a, function (a) {
            return Wi(a, b);
        });
    }
    function Zi(a, b) {
        return Ib(a, function (a) {
            return b == a.Oa || b == a.Ea;
        });
    }
    function $i() {
        var a = mf("remote_sid") || Ii("yt-remote-session-id");
        if (!a) {
            a = Ni();
        }
        Fi("yt-remote-session-id", a);
        return a;
    }
    function aj(a) {
        return a + "-" + $i();
    }
    function bj(a) {
        lf("remote_sid", $i());
        Fi(aj("yt-remote-session-screen"), a, 600);
    }
    function cj() {
        var a = aj("yt-remote-session-screen");
        if (Hi) {
            Hi.remove(a);
        }
        if (Gi) {
            Gi.remove(a);
        }
        nf("remote_sid");
    }
    function dj(a) {
        Fi(aj("yt-remote-session-player-context"), a, 30);
    }
    function ej() {
        var a = aj("yt-remote-session-player-context");
        if (Hi) {
            Hi.remove(a);
        }
        if (Gi) {
            Gi.remove(a);
        }
    }
    function fj() {
        return Ii("yt-remote-app-screens") || [];
    }
    function gj() {
        return Ii("yt-remote-online-screens") || [];
    }
    function hj(a) {
        Fi("yt-remote-online-dial-devices", a, 30);
    }
    function ij() {
        return Ii("yt-remote-online-dial-devices") || [];
    }
    function jj() {
        var a = Vi(gj());
        var b = Ri(ij());
        var b = Eb(b, function (b) {
            return !Zi(a, b.id);
        });
        return Pi(Qb(a, b));
    }
    function kj() {
        this.B = new Pg();
        Ng(this, pa(Og, this.B));
    }
    y(kj, Mg);
    kj.prototype.ga = function (a, b, c) {
        if (!this.F) {
            this.B.ga(a, b, c);
        }
    };
    kj.prototype.Sa = function (a, b, c) {
        if (!this.F) {
            this.B.Sa(a, b, c);
        }
    };
    kj.prototype.L = function (a, b) {
        if (!this.F) {
            this.B.L.apply(this.B, arguments);
        }
    };
    function lj(a) {
        if (a) {
            this.id = a.id || a.name;
            this.name = a.name;
            this.type = a.type || "REMOTE_CONTROL";
        }
    }
    lj.prototype.id = "";
    lj.prototype.name = "";
    lj.prototype.type = "REMOTE_CONTROL";
    function mj() {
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
        if ((a = nj())) {
            return l;
        }
        a = new cast.Api();
        x("yt.remote.dialapi.api_", a);
        a.addReceiverListener("YouTube", oj);
        return l;
    }
    function oj(a) {
        a = Qi(Ri(a));
        Mb(pj);
        Sb(pj, a);
        W("yt-remote-dial-device-list-update", Ri(pj));
    }
    function qj(a, b) {
        if (b.status == "running" && b.activityId) {
            a.status = "RUNNING";
            rj[a.id] = b.activityId;
        } else {
            a.status = b.status == "error" ? "ERROR" : "UNKNOWN";
            delete rj[a.id];
        }
        W("yt-remote-dial-device-status-update", a);
    }
    function sj(a, b) {
        if (b.status == "stopped") {
            a.status = "STOPPED";
            delete rj[a.id];
        } else {
            a.status = b.status == "error" ? "ERROR" : "UNKNOWN";
        }
        W("yt-remote-dial-device-status-update", a);
    }
    function tj(a) {
        var b = Ri(pj);
        return (
            Ib(b, function (b) {
                return b.id == a;
            }) || n
        );
    }
    function uj(a) {
        var b = tj(a);
        var c = nj();
        if (b && c && a in rj) {
            c.stopActivity(rj[a], pa(sj, b));
        }
    }
    function nj() {
        return t("yt.remote.dialapi.api_");
    }
    var pj = t("yt.remote.dialapi.devices_") || [];
    x("yt.remote.dialapi.devices_", pj);
    var rj = t("yt.remote.dialapi.activities_") || {};
    x("yt.remote.dialapi.activities_", rj);
    function vj(a, b) {
        this.type = a;
        this.currentTarget = this.target = b;
    }
    r = vj.prototype;
    r.dispose = function () {};
    r.kb = p;
    r.Te = l;
    r.stopPropagation = function () {
        this.kb = l;
    };
    r.preventDefault = function () {
        this.Te = p;
    };
    function wj(a) {
        wj[" "](a);
        return a;
    }
    wj[" "] = ba;
    var xj = !E || Rc(9);
    var yj = E && !Qc("9");
    if (Dc) {
        Qc("528");
    }
    if ((!Cc || !Qc("1.9b")) && (!E || !Qc("8")) && (!Bc || !Qc("9.5"))) {
        if (Dc) {
            Qc("528");
        }
    }
    if (!Cc || !!Qc("8")) {
        if (E) {
            Qc("9");
        }
    }
    var zj = Dc ? "webkitTransitionEnd" : Bc ? "oTransitionEnd" : "transitionend";
    function Aj(a, b) {
        if (a) {
            this.init(a, b);
        }
    }
    y(Aj, vj);
    r = Aj.prototype;
    r.target = n;
    r.relatedTarget = n;
    r.clientX = 0;
    r.clientY = 0;
    r.button = 0;
    r.keyCode = 0;
    r.charCode = 0;
    r.ctrlKey = p;
    r.altKey = p;
    r.shiftKey = p;
    r.lb = n;
    r.init = function (a, b) {
        var c = (this.type = a.type);
        vj.call(this, c);
        this.target = a.target || a.srcElement;
        this.currentTarget = b;
        var d = a.relatedTarget;
        if (d) {
            if (Cc) {
                var e;
                t: {
                    try {
                        wj(d.nodeName);
                        e = l;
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
        this.lb = a;
        if (a.defaultPrevented) {
            this.preventDefault();
        }
        delete this.kb;
    };
    r.stopPropagation = function () {
        Aj.V.stopPropagation.call(this);
        if (this.lb.stopPropagation) {
            this.lb.stopPropagation();
        } else {
            this.lb.cancelBubble = l;
        }
    };
    r.preventDefault = function () {
        Aj.V.preventDefault.call(this);
        var a = this.lb;
        if (a.preventDefault) {
            a.preventDefault();
        } else {
            a.returnValue = p;
            if (yj) {
                try {
                    if (a.ctrlKey || (a.keyCode >= 112 && a.keyCode <= 123)) {
                        a.keyCode = -1;
                    }
                } catch (b) {}
            }
        }
    };
    r.Ti = function () {
        return this.lb;
    };
    var Bj = "closure_listenable_" + ((Math.random() * 1000000) | 0);
    var Cj = 0;
    function Dj(a, b, c, d, e, f) {
        this.eb = a;
        this.proxy = b;
        this.src = c;
        this.type = d;
        this.capture = !!e;
        this.oc = f;
        this.key = ++Cj;
        this.removed = this.Vb = p;
    }
    Dj.prototype.handleEvent = function (a) {
        return this.eb.call(this.oc || this.src, a);
    };
    var Ej = {};
    var Fj = {};
    var Gj = {};
    var Hj = {};
    function Ij(a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                Ij(a, b[f], c, d, e);
            }
            return n;
        }
        c = Jj(c);
        if (a && a[Bj]) {
            a = a.Wa(b, c, d, e);
        } else {
            t: {
                if (!b) {
                    g(Error("Invalid event type"));
                }
                d = !!d;
                var k = Fj;
                if (!(b in k)) {
                    k[b] = {
                        P: 0,
                        Va: 0
                    };
                }
                k = k[b];
                if (!(d in k)) {
                    k[d] = {
                        P: 0,
                        Va: 0
                    };
                    k.P++;
                }
                var k = k[d];
                var f = ka(a);
                var m;
                k.Va++;
                if (k[f]) {
                    m = k[f];
                    for (var q = 0; q < m.length; q++) {
                        k = m[q];
                        if (k.eb == c && k.oc == e) {
                            if (k.removed) {
                                break;
                            }
                            m[q].Vb = p;
                            a = m[q];
                            break t;
                        }
                    }
                } else {
                    m = k[f] = [];
                    k.P++;
                }
                q = Kj();
                k = new Dj(c, q, a, b, d, e);
                k.Vb = p;
                q.src = a;
                q.eb = k;
                m.push(k);
                if (!Gj[f]) {
                    Gj[f] = [];
                }
                Gj[f].push(k);
                if (a.addEventListener) {
                    a.addEventListener(b, q, d);
                } else {
                    a.attachEvent(b in Hj ? Hj[b] : (Hj[b] = "on" + b), q);
                }
                a = Ej[k.key] = k;
            }
        }
        return a;
    }
    function Kj() {
        var a = Lj;
        var b = xj
            ? function (c) {
                  return a.call(b.src, b.eb, c);
              }
            : function (c) {
                  c = a.call(b.src, b.eb, c);
                  if (!c) {
                      return c;
                  }
              };
        return b;
    }
    function Mj(a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                Mj(a, b[f], c, d, e);
            }
        } else {
            c = Jj(c);
            if (a && a[Bj]) {
                a.Uc(b, c, d, e);
            } else {
                d = !!d;
                if ((a = Nj(a, b, d))) {
                    for (f = 0; f < a.length; f++) {
                        if (a[f].eb == c && a[f].capture == d && a[f].oc == e) {
                            Oj(a[f]);
                            break;
                        }
                    }
                }
            }
        }
    }
    function Oj(a) {
        if (ha(a) || !a || a.removed) {
            return p;
        }
        var b = a.src;
        if (b && b[Bj]) {
            return Pj(b, a);
        }
        var c = a.type;
        var d = a.proxy;
        var e = a.capture;
        if (b.removeEventListener) {
            b.removeEventListener(c, d, e);
        } else if (b.detachEvent) {
            b.detachEvent(c in Hj ? Hj[c] : (Hj[c] = "on" + c), d);
        }
        b = ka(b);
        if (Gj[b]) {
            d = Gj[b];
            Ob(d, a);
            if (d.length == 0) {
                delete Gj[b];
            }
        }
        a.removed = l;
        if ((d = Fj[c][e][b])) {
            d.xf = l;
            Qj(c, e, b, d);
        }
        delete Ej[a.key];
        return l;
    }
    function Qj(a, b, c, d) {
        if (!d.jd && d.xf) {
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
            d.xf = p;
            if (f == 0) {
                delete Fj[a][b][c];
                Fj[a][b].P--;
                if (Fj[a][b].P == 0) {
                    delete Fj[a][b];
                    Fj[a].P--;
                }
                if (Fj[a].P == 0) {
                    delete Fj[a];
                }
            }
        }
    }
    function Nj(a, b, c) {
        var d = Fj;
        if (b in d && ((d = d[b]), c in d && ((d = d[c]), (a = ka(a)), d[a]))) {
            return d[a];
        } else {
            return n;
        }
    }
    function Rj(a, b, c, d, e) {
        var f = 1;
        b = ka(b);
        if (a[b]) {
            var k = --a.Va;
            var m = a[b];
            if (m.jd) {
                m.jd++;
            } else {
                m.jd = 1;
            }
            try {
                for (var q = m.length, B = 0; B < q; B++) {
                    var I = m[B];
                    if (I && !I.removed) {
                        f &= Sj(I, e) !== p;
                    }
                }
            } finally {
                a.Va = Math.max(k, a.Va);
                m.jd--;
                Qj(c, d, b, m);
            }
        }
        return Boolean(f);
    }
    function Sj(a, b) {
        if (a.Vb) {
            Oj(a);
        }
        return a.handleEvent(b);
    }
    function Lj(a, b) {
        if (a.removed) {
            return l;
        }
        var c = a.type;
        var d = Fj;
        if (!(c in d)) {
            return l;
        }
        var d = d[c];
        var e;
        var f;
        if (!xj) {
            e = b || t("window.event");
            var k = l in d;
            var m = p in d;
            if (k) {
                if (e.keyCode < 0 || e.returnValue != h) {
                    return l;
                }
                t: {
                    var q = p;
                    if (e.keyCode == 0) {
                        try {
                            e.keyCode = -1;
                            break t;
                        } catch (B) {
                            q = l;
                        }
                    }
                    if (q || e.returnValue == h) {
                        e.returnValue = l;
                    }
                }
            }
            q = new Aj();
            q.init(e, this);
            e = l;
            try {
                if (k) {
                    var I = [];
                    for (var M = q.currentTarget; M; M = M.parentNode) {
                        I.push(M);
                    }
                    f = d[l];
                    f.Va = f.P;
                    for (var O = I.length - 1; !q.kb && O >= 0 && f.Va; O--) {
                        q.currentTarget = I[O];
                        e &= Rj(f, I[O], c, l, q);
                    }
                    if (m) {
                        f = d[p];
                        f.Va = f.P;
                        for (O = 0; !q.kb && O < I.length && f.Va; O++) {
                            q.currentTarget = I[O];
                            e &= Rj(f, I[O], c, p, q);
                        }
                    }
                } else {
                    e = Sj(a, q);
                }
            } finally {
                if (I) {
                    I.length = 0;
                }
            }
            return e;
        }
        c = new Aj(b, this);
        return (e = Sj(a, c));
    }
    var Tj = "__closure_events_fn_" + ((Math.random() * 1000000000) >>> 0);
    function Jj(a) {
        if (ia(a)) {
            return a;
        } else {
            return (
                a[Tj] ||
                (a[Tj] = function (b) {
                    return a.handleEvent(b);
                })
            );
        }
    }
    function Uj() {
        this.e = {};
        this.cc = this;
    }
    y(Uj, Mg);
    Uj.prototype[Bj] = l;
    r = Uj.prototype;
    r.Ld = n;
    r.addEventListener = function (a, b, c, d) {
        Ij(this, a, b, c, d);
    };
    r.removeEventListener = function (a, b, c, d) {
        Mj(this, a, b, c, d);
    };
    function Vj(a, b) {
        var c;
        var d = a.Ld;
        if (d) {
            c = [];
            var e = 1;
            for (; d; d = d.Ld) {
                c.push(d);
                ++e;
            }
        }
        var d = a.cc;
        var e = b;
        var f = e.type || e;
        if (u(e)) {
            e = new vj(e, d);
        } else if (e instanceof vj) {
            e.target = e.target || d;
        } else {
            var k = e;
            var e = new vj(f, d);
            qc(e, k);
        }
        var k = l;
        var m;
        if (c) {
            for (var q = c.length - 1; !e.kb && q >= 0; q--) {
                m = e.currentTarget = c[q];
                k = Wj(m, f, l, e) && k;
            }
        }
        if (!e.kb) {
            m = e.currentTarget = d;
            k = Wj(m, f, l, e) && k;
            if (!e.kb) {
                k = Wj(m, f, p, e) && k;
            }
        }
        if (c) {
            for (q = 0; !e.kb && q < c.length; q++) {
                m = e.currentTarget = c[q];
                k = Wj(m, f, p, e) && k;
            }
        }
    }
    r.T = function () {
        Uj.V.T.call(this);
        var a = 0;
        var b;
        for (b in this.e) {
            for (var c = this.e[b], d = 0; d < c.length; d++) {
                ++a;
                delete Ej[c[d].key];
                c[d].removed = l;
            }
            c.length = 0;
        }
        this.Ld = n;
    };
    r.Wa = function (a, b, c, d) {
        var e;
        e = this.e[a] || (this.e[a] = []);
        var f = Xj(e, b, c, d);
        if (f > -1) {
            a = e[f];
            a.Vb = p;
            e = a;
        } else {
            a = new Dj(b, n, this, a, !!c, d);
            a.Vb = p;
            e.push(a);
            e = a;
        }
        return e;
    };
    r.Uc = function (a, b, c, d) {
        if (!(a in this.e)) {
            return p;
        }
        a = this.e[a];
        b = Xj(a, b, c, d);
        if (b > -1) {
            c = a[b];
            delete Ej[c.key];
            c.removed = l;
            return Cb.splice.call(a, b, 1).length == 1;
        } else {
            return p;
        }
    };
    function Pj(a, b) {
        var c = b.type;
        if (!(c in a.e)) {
            return p;
        }
        if ((c = Ob(a.e[c], b))) {
            delete Ej[b.key];
            b.removed = l;
        }
        return c;
    }
    function Wj(a, b, c, d) {
        if (!(b in a.e)) {
            return l;
        }
        var e = l;
        b = Rb(a.e[b]);
        for (var f = 0; f < b.length; ++f) {
            var k = b[f];
            if (k && !k.removed && k.capture == c) {
                if (k.Vb) {
                    Pj(a, k);
                }
                e = k.handleEvent(d) !== p && e;
            }
        }
        return e && d.Te != p;
    }
    function Xj(a, b, c, d) {
        for (var e = 0; e < a.length; ++e) {
            var f = a[e];
            if (f.eb == b && f.capture == !!c && f.oc == d) {
                return e;
            }
        }
        return -1;
    }
    function Yj(a, b) {
        this.e = new ih(a);
        this.b = b ? fh : eh;
    }
    Yj.prototype.stringify = function (a) {
        return hh(this.e, a);
    };
    Yj.prototype.parse = function (a) {
        return this.b(a);
    };
    function Zj(a, b) {
        Uj.call(this);
        this.b = a || 1;
        this.i = b || ak;
        this.j = v(this.Tg, this);
        this.k = w();
    }
    y(Zj, Uj);
    Zj.prototype.g = p;
    var ak = s;
    r = Zj.prototype;
    r.Aa = n;
    function bk(a, b) {
        a.b = b;
        if (a.Aa && a.g) {
            a.stop();
            a.start();
        } else if (a.Aa) {
            a.stop();
        }
    }
    r.Tg = function () {
        if (this.g) {
            var a = w() - this.k;
            if (a > 0 && a < this.b * 0.8) {
                this.Aa = this.i.setTimeout(this.j, this.b - a);
            } else {
                if (this.Aa) {
                    this.i.clearTimeout(this.Aa);
                    this.Aa = n;
                }
                Vj(this, "tick");
                if (this.g) {
                    this.Aa = this.i.setTimeout(this.j, this.b);
                    this.k = w();
                }
            }
        }
    };
    r.start = function () {
        this.g = l;
        if (!this.Aa) {
            this.Aa = this.i.setTimeout(this.j, this.b);
            this.k = w();
        }
    };
    r.stop = function () {
        this.g = p;
        if (this.Aa) {
            this.i.clearTimeout(this.Aa);
            this.Aa = n;
        }
    };
    r.T = function () {
        Zj.V.T.call(this);
        this.stop();
        delete this.i;
    };
    function ck(a, b, c) {
        this.i = a;
        this.g = b;
        this.e = c;
        this.b = v(this.xg, this);
    }
    y(ck, Mg);
    r = ck.prototype;
    r.$c = p;
    r.Qb = n;
    r.stop = function () {
        if (this.Qb) {
            ak.clearTimeout(this.Qb);
            this.Qb = n;
            this.$c = p;
        }
    };
    r.T = function () {
        ck.V.T.call(this);
        this.stop();
    };
    r.xg = function () {
        this.Qb = n;
        if (this.$c) {
            this.$c = p;
            dk(this);
        }
    };
    function dk(a) {
        var b;
        b = a.b;
        var c = a.g;
        if (!ia(b)) {
            if (b && typeof b.handleEvent == "function") {
                b = v(b.handleEvent, b);
            } else {
                g(Error("Invalid listener argument"));
            }
        }
        b = c > 2147483647 ? -1 : ak.setTimeout(b, c || 0);
        a.Qb = b;
        a.i.call(a.e);
    }
    function ek(a) {
        this.e = a;
        this.b = {};
    }
    y(ek, Mg);
    var fk = [];
    r = ek.prototype;
    r.Wa = function (a, b, c, d, e) {
        if (!fa(b)) {
            fk[0] = b;
            b = fk;
        }
        for (var f = 0; f < b.length; f++) {
            var k = Ij(a, b[f], c || this, d || p, e || this.e || this);
            this.b[k.key] = k;
        }
        return this;
    };
    r.Uc = function (a, b, c, d, e) {
        if (fa(b)) {
            for (var f = 0; f < b.length; f++) {
                this.Uc(a, b[f], c, d, e);
            }
        } else {
            e = e || this.e || this;
            d = !!d;
            c = Jj(c || this);
            t: if (a && a[Bj]) {
                a = a.e[b];
                b = -1;
                if (a) {
                    b = Xj(a, c, d, e);
                }
                e = b > -1 ? a[b] : n;
            } else {
                if ((a = Nj(a, b, d))) {
                    for (b = 0; b < a.length; b++) {
                        if (!a[b].removed && a[b].eb == c && a[b].capture == d && a[b].oc == e) {
                            e = a[b];
                            break t;
                        }
                    }
                }
                e = n;
            }
            if (e) {
                Oj(e);
                delete this.b[e.key];
            }
        }
        return this;
    };
    r.removeAll = function () {
        hc(this.b, Oj);
        this.b = {};
    };
    r.T = function () {
        ek.V.T.call(this);
        this.removeAll();
    };
    r.handleEvent = function () {
        g(Error("EventHandler.handleEvent not implemented"));
    };
    function gk() {}
    gk.prototype.b = n;
    var hk;
    function ik() {}
    y(ik, gk);
    function jk(a) {
        if ((a = kk(a))) {
            return new ActiveXObject(a);
        } else {
            return new XMLHttpRequest();
        }
    }
    function lk(a) {
        var b = {};
        if (kk(a)) {
            b[0] = l;
            b[1] = l;
        }
        return b;
    }
    function kk(a) {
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
    hk = new ik();
    function mk(a, b, c, d, e) {
        this.e = a;
        this.b = b;
        this.j = c;
        this.g = d;
        this.i = e || 1;
        this.B = 45000;
        this.F = new ek(this);
        this.k = new Zj();
        bk(this.k, 250);
    }
    r = mk.prototype;
    r.mb = n;
    r.Ha = p;
    r.Rb = n;
    r.Dd = n;
    r.dc = n;
    r.Ob = n;
    r.Xa = n;
    r.ua = n;
    r.Mb = n;
    r.da = n;
    r.gc = 0;
    r.Da = n;
    r.Lb = n;
    r.nb = n;
    r.bc = -1;
    r.ge = l;
    r.tb = p;
    r.nd = 0;
    r.Fc = n;
    function nk(a, b) {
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
    var ok = {};
    var pk = {};
    r = mk.prototype;
    r.setTimeout = function (a) {
        this.B = a;
    };
    function qk(a, b, c) {
        a.Ob = 1;
        a.Xa = mi(b.Q());
        a.Mb = c;
        a.H = l;
        rk(a, n);
    }
    function sk(a, b, c, d, e) {
        a.Ob = 1;
        a.Xa = mi(b.Q());
        a.Mb = n;
        a.H = c;
        if (e) {
            a.ge = p;
        }
        rk(a, d);
    }
    function rk(a, b) {
        a.dc = w();
        tk(a);
        a.ua = a.Xa.Q();
        ki(a.ua, "t", a.i);
        a.gc = 0;
        a.da = a.e.qd(a.e.Jc() ? b : n);
        if (a.nd > 0) {
            a.Fc = new ck(v(a.he, a, a.da), a.nd);
        }
        a.F.Wa(a.da, "readystatechange", a.qg);
        var c = a.mb ? oc(a.mb) : {};
        if (a.Mb) {
            a.Lb = "POST";
            c["Content-Type"] = "application/x-www-form-urlencoded";
            a.da.send(a.ua, a.Lb, a.Mb, c);
        } else {
            a.Lb = "GET";
            if (a.ge && !Dc) {
                c.Connection = "close";
            }
            a.da.send(a.ua, a.Lb, n, c);
        }
        a.e.Ca(1);
        var d = a.Mb;
        if (d) {
            var c = "";
            for (var d = d.split("&"), e = 0; e < d.length; e++) {
                var f = d[e].split("=");
                if (f.length > 1) {
                    var k = f[0];
                    var f = f[1];
                    var m = k.split("_");
                    var c = m.length >= 2 && m[1] == "type" ? c + (k + "=" + f + "&") : c + (k + "=redacted&");
                }
            }
        } else {
            c = n;
        }
        a.b.info("XMLHTTP REQ (" + a.g + ") [attempt " + a.i + "]: " + a.Lb + "\n" + a.ua + "\n" + c);
    }
    r.qg = function (a) {
        a = a.target;
        var b = this.Fc;
        if (b && uk(a) == 3) {
            this.b.debug("Throttling readystatechange.");
            if (!b.Qb) {
                dk(b);
            } else {
                b.$c = l;
            }
        } else {
            this.he(a);
        }
    };
    r.he = function (a) {
        try {
            if (a == this.da) {
                t: {
                    var b = uk(this.da);
                    var c = this.da.B;
                    var d = vk(this.da);
                    if ((E && !Rc(10)) || (Dc && !Qc("420+"))) {
                        if (b < 4) {
                            break t;
                        }
                    } else if (b < 3 || (b == 3 && !Bc && !wk(this.da))) {
                        break t;
                    }
                    if (!this.tb && b == 4 && c != 7) {
                        if (c == 8 || d <= 0) {
                            this.e.Ca(3);
                        } else {
                            this.e.Ca(2);
                        }
                    }
                    xk(this);
                    var e = vk(this.da);
                    this.bc = e;
                    var f = wk(this.da);
                    if (!f) {
                        this.b.debug("No response text for uri " + this.ua + " status " + e);
                    }
                    this.Ha = e == 200;
                    this.b.info(
                        "XMLHTTP RESP (" +
                            this.g +
                            ") [ attempt " +
                            this.i +
                            "]: " +
                            this.Lb +
                            "\n" +
                            this.ua +
                            "\n" +
                            b +
                            " " +
                            e
                    );
                    if (this.Ha) {
                        if (b == 4) {
                            yk(this);
                        }
                        if (this.H) {
                            zk(this, b, f);
                            if (Bc && b == 3) {
                                this.F.Wa(this.k, "tick", this.ng);
                                this.k.start();
                            }
                        } else {
                            Ak(this.b, this.g, f, n);
                            Bk(this, f);
                        }
                        if (this.Ha && !this.tb) {
                            if (b == 4) {
                                this.e.Gc(this);
                            } else {
                                this.Ha = p;
                                tk(this);
                            }
                        }
                    } else {
                        this.nb = e == 400 && f.indexOf("Unknown SID") > 0 ? 3 : 0;
                        Ck();
                        yk(this);
                        Dk(this);
                    }
                }
            }
        } catch (k) {
            this.b.debug("Failed call to OnXmlHttpReadyStateChanged_");
            if (this.da && wk(this.da)) {
                wk(this.da);
            }
        } finally {
        }
    };
    function zk(a, b, c) {
        for (var d = l; !a.tb && a.gc < c.length;) {
            var e = Ek(a, c);
            if (e == pk) {
                if (b == 4) {
                    a.nb = 4;
                    Ck();
                    d = p;
                }
                Ak(a.b, a.g, n, "[Incomplete Response]");
                break;
            } else if (e == ok) {
                a.nb = 4;
                Ck();
                Ak(a.b, a.g, c, "[Invalid Chunk]");
                d = p;
                break;
            } else {
                Ak(a.b, a.g, e, n);
                Bk(a, e);
            }
        }
        if (b == 4 && c.length == 0) {
            a.nb = 1;
            Ck();
            d = p;
        }
        a.Ha = a.Ha && d;
        if (!d) {
            Ak(a.b, a.g, c, "[Invalid Chunked Response]");
            yk(a);
            Dk(a);
        }
    }
    r.ng = function () {
        var a = uk(this.da);
        var b = wk(this.da);
        if (this.gc < b.length) {
            xk(this);
            zk(this, a, b);
            if (this.Ha && a != 4) {
                tk(this);
            }
        }
    };
    function Ek(a, b) {
        var c = a.gc;
        var d = b.indexOf("\n", c);
        if (d == -1) {
            return pk;
        }
        c = Number(b.substring(c, d));
        if (isNaN(c)) {
            return ok;
        }
        d += 1;
        if (d + c > b.length) {
            return pk;
        }
        var e = b.substr(d, c);
        a.gc = d + c;
        return e;
    }
    function Fk(a, b) {
        a.dc = w();
        tk(a);
        var c = b ? window.location.hostname : "";
        a.ua = a.Xa.Q();
        ji(a.ua, "DOMAIN", c);
        ji(a.ua, "t", a.i);
        try {
            a.Da = new ActiveXObject("htmlfile");
        } catch (d) {
            yk(a);
            a.nb = 7;
            Ck();
            Dk(a);
            return;
        }
        var e = "<html><body>";
        if (b) {
            e += '<script>document.domain="' + c + '"</script>';
        }
        e += "</body></html>";
        a.Da.open();
        a.Da.write(e);
        a.Da.close();
        a.Da.parentWindow.m = v(a.rg, a);
        a.Da.parentWindow.d = v(a.ke, a, l);
        a.Da.parentWindow.rpcClose = v(a.ke, a, p);
        c = a.Da.createElement("div");
        a.Da.parentWindow.document.body.appendChild(c);
        c.innerHTML = '<iframe src="' + a.ua + '"></iframe>';
        a.b.info("TRIDENT REQ (" + a.g + ") [ attempt " + a.i + "]: GET\n" + a.ua);
        a.e.Ca(1);
    }
    r.rg = function (a) {
        Gk(v(this.Gj, this, a), 0);
    };
    r.Gj = function (a) {
        if (!this.tb) {
            var b = this.b;
            b.info("TRIDENT TEXT (" + this.g + "): " + Hk(b, a));
            xk(this);
            Bk(this, a);
            tk(this);
        }
    };
    r.ke = function (a) {
        Gk(v(this.Fj, this, a), 0);
    };
    r.Fj = function (a) {
        if (!this.tb) {
            this.b.info("TRIDENT TEXT (" + this.g + "): " + a ? "success" : "failure");
            yk(this);
            this.Ha = a;
            this.e.Gc(this);
            this.e.Ca(4);
        }
    };
    function Ik(a) {
        a.tb = l;
        yk(a);
    }
    function tk(a) {
        a.Dd = w() + a.B;
        Jk(a, a.B);
    }
    function Jk(a, b) {
        if (a.Rb != n) {
            g(Error("WatchDog timer not null"));
        }
        a.Rb = Gk(v(a.ej, a), b);
    }
    function xk(a) {
        if (a.Rb) {
            s.clearTimeout(a.Rb);
            a.Rb = n;
        }
    }
    r.ej = function () {
        this.Rb = n;
        var a = w();
        if (a - this.Dd >= 0) {
            this.b.info("TIMEOUT: " + this.ua);
            if (this.Ob != 2) {
                this.e.Ca(3);
            }
            yk(this);
            this.nb = 2;
            Ck();
            Dk(this);
        } else {
            Jk(this, this.Dd - a);
        }
    };
    function Dk(a) {
        if (!a.e.Qe() && !a.tb) {
            a.e.Gc(a);
        }
    }
    function yk(a) {
        xk(a);
        Og(a.Fc);
        a.Fc = n;
        a.k.stop();
        a.F.removeAll();
        if (a.da) {
            var b = a.da;
            a.da = n;
            if (b.b && b.g) {
                Kk(b, "Aborting");
                b.g = p;
                b.i = l;
                b.b.abort();
                b.i = p;
                b.B = 7;
                Vj(b, "complete");
                Vj(b, "abort");
                Lk(b);
            }
            b.dispose();
        }
        if (a.Da) {
            a.Da = n;
        }
    }
    function Bk(a, b) {
        try {
            a.e.Re(a, b);
            a.e.Ca(4);
        } catch (c) {}
    }
    function Mk() {}
    function Ak(a, b, c, d) {
        a.info("XMLHTTP TEXT (" + b + "): " + Hk(a, c) + (d ? " " + d : ""));
    }
    Mk.prototype.debug = function (a) {
        this.info(a);
    };
    Mk.prototype.info = function () {};
    function Hk(a, b) {
        if (!b || b == "y2f%") {
            return b;
        }
        try {
            var c = fh(b);
            if (c) {
                for (var d = 0; d < c.length; d++) {
                    if (fa(c[d])) {
                        var e = c[d];
                        if (!(e.length < 2)) {
                            var f = e[1];
                            if (fa(f) && !(f.length < 1)) {
                                var k = f[0];
                                if (k != "noop" && k != "stop") {
                                    for (var m = 1; m < f.length; m++) {
                                        f[m] = "";
                                    }
                                }
                            }
                        }
                    }
                }
            }
            return gh(c);
        } catch (q) {
            a.debug("Exception parsing expected JS array - probably was not JS");
            return b;
        }
    }
    function Nk(a, b, c, d, e) {
        new Mk().debug("TestLoadImageWithRetries: " + e);
        if (d == 0) {
            c(p);
        } else {
            var f = e || 0;
            d--;
            Ok(a, b, function (e) {
                if (e) {
                    c(l);
                } else {
                    s.setTimeout(function () {
                        Nk(a, b, c, d, f);
                    }, f);
                }
            });
        }
    }
    function Ok(a, b, c) {
        var d = new Mk();
        d.debug("TestLoadImage: loading " + a);
        var e = new Image();
        e.onload = function () {
            try {
                d.debug("TestLoadImage: loaded");
                Pk(e);
                c(l);
            } catch (a) {}
        };
        e.onerror = function () {
            try {
                d.debug("TestLoadImage: error");
                Pk(e);
                c(p);
            } catch (a) {}
        };
        e.onabort = function () {
            try {
                d.debug("TestLoadImage: abort");
                Pk(e);
                c(p);
            } catch (a) {}
        };
        e.ontimeout = function () {
            try {
                d.debug("TestLoadImage: timeout");
                Pk(e);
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
    function Pk(a) {
        a.onload = n;
        a.onerror = n;
        a.onabort = n;
        a.ontimeout = n;
    }
    function Qk(a, b) {
        this.b = a;
        this.e = b;
        this.g = new Yj(n, l);
    }
    r = Qk.prototype;
    r.sd = n;
    r.ea = n;
    r.Oc = p;
    r.qe = n;
    r.Nc = n;
    r.xd = n;
    r.Bd = n;
    r.wa = n;
    r.wb = -1;
    r.jc = n;
    r.kc = n;
    r.connect = function (a) {
        this.Bd = a;
        a = Rk(this.b, this.Bd);
        Ck();
        this.qe = w();
        var b = this.b.H;
        if (b != n) {
            this.jc = b[0];
            if ((this.kc = b[1])) {
                this.wa = 1;
                Sk(this);
            } else {
                this.wa = 2;
                Tk(this);
            }
        } else {
            ki(a, "MODE", "init");
            this.ea = new mk(this, this.e, h, h, h);
            this.ea.mb = this.sd;
            sk(this.ea, a, p, n, l);
            this.wa = 0;
        }
    };
    function Sk(a) {
        var b = Uk(a.b, a.kc, "/mail/images/cleardot.gif");
        mi(b);
        Nk(b.toString(), 5000, v(a.Ch, a), 3, 2000);
        a.Ca(1);
    }
    r.Ch = function (a) {
        if (a) {
            this.wa = 2;
            Tk(this);
        } else {
            Ck();
            var b = this.b;
            b.b.debug("Test Connection Blocked");
            b.Ra = b.cb.wb;
            Vk(b, 9);
        }
        if (a) {
            this.Ca(2);
        }
    };
    function Tk(a) {
        a.e.debug("TestConnection: starting stage 2");
        var b = a.b.N;
        if (b != n) {
            a.e.debug("TestConnection: skipping stage 2, precomputed result is " + b ? "Buffered" : "Unbuffered");
            Ck();
            if (b) {
                Ck();
                Wk(a.b, a, p);
            } else {
                Ck();
                Wk(a.b, a, l);
            }
        } else {
            a.ea = new mk(a, a.e, h, h, h);
            a.ea.mb = a.sd;
            b = Xk(a.b, a.jc, a.Bd);
            Ck();
            if (!E || Rc(10)) {
                ki(b, "TYPE", "xmlhttp");
                sk(a.ea, b, p, a.jc, p);
            } else {
                ki(b, "TYPE", "html");
                var c = a.ea;
                a = Boolean(a.jc);
                c.Ob = 3;
                c.Xa = mi(b.Q());
                Fk(c, a);
            }
        }
    }
    r.qd = function (a) {
        return this.b.qd(a);
    };
    r.Qe = function () {
        return p;
    };
    r.Re = function (a, b) {
        this.wb = a.bc;
        if (this.wa == 0) {
            this.e.debug("TestConnection: Got data for stage 1");
            if (b) {
                try {
                    var c = this.g.parse(b);
                } catch (d) {
                    Yk(this.b, this);
                    return;
                }
                this.jc = c[0];
                this.kc = c[1];
            } else {
                this.e.debug("TestConnection: Null responseText");
                Yk(this.b, this);
            }
        } else if (this.wa == 2) {
            if (this.Oc) {
                Ck();
                this.xd = w();
            } else if (b == "11111") {
                Ck();
                this.Oc = l;
                this.Nc = w();
                c = this.Nc - this.qe;
                if (!E || Rc(10) || c < 500) {
                    this.wb = 200;
                    Ik(this.ea);
                    this.e.debug("Test connection succeeded; using streaming connection");
                    Ck();
                    Wk(this.b, this, l);
                }
            } else {
                Ck();
                this.Nc = this.xd = w();
                this.Oc = p;
            }
        }
    };
    r.Gc = function () {
        this.wb = this.ea.bc;
        if (this.ea.Ha) {
            if (this.wa == 0) {
                this.e.debug("TestConnection: request complete for initial check");
                if (this.kc) {
                    this.wa = 1;
                    Sk(this);
                } else {
                    this.wa = 2;
                    Tk(this);
                }
            } else if (this.wa == 2) {
                this.e.debug("TestConnection: request complete for stage 2");
                var a = p;
                if ((a = !E || Rc(10) ? this.Oc : this.xd - this.Nc < 200 ? p : l)) {
                    this.e.debug("Test connection succeeded; using streaming connection");
                    Ck();
                    Wk(this.b, this, l);
                } else {
                    this.e.debug("Test connection failed; not using streaming");
                    Ck();
                    Wk(this.b, this, p);
                }
            }
        } else {
            this.e.debug("TestConnection: request failed, in state " + this.wa);
            if (this.wa == 0) {
                Ck();
            } else if (this.wa == 2) {
                Ck();
            }
            Yk(this.b, this);
        }
    };
    r.Jc = function () {
        return this.b.Jc();
    };
    r.Ca = function (a) {
        this.b.Ca(a);
    };
    function Zk(a) {
        Uj.call(this);
        this.headers = new Pd();
        this.k = a || n;
        this.g = p;
        this.Z = this.b = n;
        this.pa = this.N = "";
        this.B = 0;
        this.i = this.la = this.H = this.ia = p;
        this.j = n;
        this.Ga = "";
        this.Qa = p;
    }
    y(Zk, Uj);
    var $k = /^https?$/i;
    var al = ["POST", "PUT", "DELETE"];
    Zk.prototype.send = function (a, b, c, d) {
        if (this.b) {
            g(Error("[goog.net.XhrIo] Object is active with another request=" + this.N + "; newUri=" + a));
        }
        b = b ? b.toUpperCase() : "GET";
        this.N = a;
        this.B = 0;
        this.pa = b;
        this.ia = p;
        this.g = l;
        this.b = this.k ? jk(this.k) : jk(hk);
        this.Z = this.k ? this.k.b || (this.k.b = lk(this.k)) : hk.b || (hk.b = lk(hk));
        this.b.onreadystatechange = v(this.za, this);
        try {
            $g(Kk(this, "Opening Xhr"));
            this.la = l;
            this.b.open(b, a, l);
            this.la = p;
        } catch (e) {
            $g(Kk(this, "Error opening Xhr: " + e.message));
            bl(this, e);
            return;
        }
        a = c || "";
        var f = this.headers.Q();
        if (d) {
            Od(d, function (a, b) {
                f.set(b, a);
            });
        }
        d = Ib(f.$a(), cl);
        c = s.FormData && a instanceof s.FormData;
        if (Lb(al, b) && !d && !c) {
            f.set("Content-Type", "application/x-www-form-urlencoded;charset=utf-8");
        }
        Od(
            f,
            function (a, b) {
                this.b.setRequestHeader(b, a);
            },
            this
        );
        if (this.Ga) {
            this.b.responseType = this.Ga;
        }
        if ("withCredentials" in this.b) {
            this.b.withCredentials = this.Qa;
        }
        try {
            if (this.j) {
                ak.clearTimeout(this.j);
                this.j = n;
            }
            $g(Kk(this, "Sending request"));
            this.H = l;
            this.b.send(a);
            this.H = p;
        } catch (k) {
            $g(Kk(this, "Send error: " + k.message));
            bl(this, k);
        }
    };
    function cl(a) {
        return a.toLowerCase() == "content-type";
    }
    function bl(a, b) {
        a.g = p;
        if (a.b) {
            a.i = l;
            a.b.abort();
            a.i = p;
        }
        a.Dc = b;
        a.B = 5;
        dl(a);
        Lk(a);
    }
    function dl(a) {
        if (!a.ia) {
            a.ia = l;
            Vj(a, "complete");
            Vj(a, "error");
        }
    }
    Zk.prototype.T = function () {
        if (this.b) {
            if (this.g) {
                this.g = p;
                this.i = l;
                this.b.abort();
                this.i = p;
            }
            Lk(this, l);
        }
        Zk.V.T.call(this);
    };
    Zk.prototype.za = function () {
        if (!this.la && !this.H && !this.i) {
            this.md();
        } else {
            el(this);
        }
    };
    Zk.prototype.md = function () {
        el(this);
    };
    function el(a) {
        if (a.g && typeof aa != "undefined") {
            if (a.Z[1] && uk(a) == 4 && vk(a) == 2) {
                Kk(a, "Local request error detected and ignored");
            } else if (a.H && uk(a) == 4) {
                ak.setTimeout(v(a.za, a), 0);
            } else {
                Vj(a, "readystatechange");
                if (uk(a) == 4) {
                    Kk(a, "Request complete");
                    a.g = p;
                    try {
                        var b = vk(a);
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
                                d = l;
                                break t;
                            default:
                                d = p;
                        }
                        if (!(c = d)) {
                            var e;
                            if ((e = b === 0)) {
                                var f = Yf(String(a.N))[1] || n;
                                if (!f && self.location) {
                                    var k = self.location.protocol;
                                    var f = k.substr(0, k.length - 1);
                                }
                                e = !$k.test(f ? f.toLowerCase() : "");
                            }
                            c = e;
                        }
                        if (c) {
                            Vj(a, "complete");
                            Vj(a, "success");
                        } else {
                            a.B = 6;
                            var m;
                            try {
                                m = uk(a) > 2 ? a.b.statusText : "";
                            } catch (q) {
                                m = "";
                            }
                            a.Dc = m + " [" + vk(a) + "]";
                            dl(a);
                        }
                    } finally {
                        Lk(a);
                    }
                }
            }
        }
    }
    function Lk(a, b) {
        if (a.b) {
            var c = a.b;
            var d = a.Z[0] ? ba : n;
            a.b = n;
            a.Z = n;
            if (a.j) {
                ak.clearTimeout(a.j);
                a.j = n;
            }
            if (!b) {
                Vj(a, "ready");
            }
            try {
                c.onreadystatechange = d;
            } catch (e) {}
        }
    }
    function uk(a) {
        if (a.b) {
            return a.b.readyState;
        } else {
            return 0;
        }
    }
    function vk(a) {
        try {
            if (uk(a) > 2) {
                return a.b.status;
            } else {
                return -1;
            }
        } catch (b) {
            return -1;
        }
    }
    function wk(a) {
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
    function Kk(a, b) {
        return b + " [" + a.pa + " " + a.N + " " + vk(a) + "]";
    }
    function fl(a, b, c) {
        this.B = a || n;
        this.e = 1;
        this.g = [];
        this.i = [];
        this.b = new Mk();
        this.k = new Yj(n, l);
        this.H = b || n;
        this.N = c != n ? c : n;
    }
    function gl(a, b) {
        this.b = a;
        this.map = b;
        this.S = n;
    }
    r = fl.prototype;
    r.qc = n;
    r.qa = n;
    r.ca = n;
    r.pd = n;
    r.Hc = n;
    r.je = n;
    r.Lc = n;
    r.ec = 0;
    r.Cg = 0;
    r.oa = n;
    r.ab = n;
    r.Ta = n;
    r.xb = n;
    r.cb = n;
    r.Kc = n;
    r.Jb = -1;
    r.pe = -1;
    r.Ra = -1;
    r.fc = 0;
    r.Pb = 0;
    r.pb = 8;
    var hl = new Uj();
    function il(a) {
        vj.call(this, "statevent", a);
    }
    y(il, vj);
    function jl(a) {
        vj.call(this, "timingevent", a);
    }
    y(jl, vj);
    function kl(a) {
        vj.call(this, "serverreachability", a);
    }
    y(kl, vj);
    r = fl.prototype;
    r.connect = function (a, b, c, d, e) {
        this.b.debug("connect()");
        Ck();
        this.pd = b;
        this.qc = c || {};
        if (d && ea(e)) {
            this.qc.OSID = d;
            this.qc.OAID = e;
        }
        this.b.debug("connectTest_()");
        this.cb = new Qk(this, this.b);
        this.cb.sd = n;
        this.cb.g = this.k;
        this.cb.connect(a);
    };
    function ll(a) {
        if (a.cb) {
            var b = a.cb;
            if (b.ea) {
                Ik(b.ea);
                b.ea = n;
            }
            b.wb = -1;
            a.cb = n;
        }
        if (a.ca) {
            Ik(a.ca);
            a.ca = n;
        }
        if (a.Ta) {
            s.clearTimeout(a.Ta);
            a.Ta = n;
        }
        ml(a);
        if (a.qa) {
            Ik(a.qa);
            a.qa = n;
        }
        if (a.ab) {
            s.clearTimeout(a.ab);
            a.ab = n;
        }
    }
    r.Qe = function () {
        return this.e == 0;
    };
    function nl(a) {
        var b = 0;
        if (a.ca) {
            b++;
        }
        if (a.qa) {
            b++;
        }
        return b;
    }
    function ol(a) {
        if (!a.qa && !a.ab) {
            a.ab = Gk(v(a.ue, a), 0);
            a.fc = 0;
        }
    }
    r.ue = function (a) {
        this.ab = n;
        this.b.debug("startForwardChannel_");
        if (this.e == 1) {
            if (!a) {
                this.b.debug("open_()");
                this.ec = Math.floor(Math.random() * 100000);
                a = this.ec++;
                var b = new mk(this, this.b, "", a, h);
                b.mb = n;
                var c = pl(this);
                var d = this.Hc.Q();
                ji(d, "RID", a);
                if (this.B) {
                    ji(d, "CVER", this.B);
                }
                ql(this, d);
                qk(b, d, c);
                this.qa = b;
                this.e = 2;
            }
        } else if (this.e == 3) {
            if (a) {
                rl(this, a);
            } else if (this.g.length == 0) {
                this.b.debug("startForwardChannel_ returned: nothing to send");
            } else if (!this.qa) {
                rl(this);
                this.b.debug("startForwardChannel_ finished, sent request");
            }
        }
    };
    function rl(a, b) {
        var c;
        var d;
        if (b) {
            if (a.pb > 6) {
                a.g = a.i.concat(a.g);
                a.i.length = 0;
                c = a.ec - 1;
                d = pl(a);
            } else {
                c = b.g;
                d = b.Mb;
            }
        } else {
            c = a.ec++;
            d = pl(a);
        }
        var e = a.Hc.Q();
        ji(e, "SID", a.j);
        ji(e, "RID", c);
        ji(e, "AID", a.Jb);
        ql(a, e);
        c = new mk(a, a.b, a.j, c, a.fc + 1);
        c.mb = n;
        c.setTimeout(Math.round(10000) + Math.round(Math.random() * 10000));
        a.qa = c;
        qk(c, e, d);
    }
    function ql(a, b) {
        if (a.oa) {
            var c = a.oa.Ef(a);
            if (c) {
                Od(c, function (a, c) {
                    ji(b, c, a);
                });
            }
        }
    }
    function pl(a) {
        var b = Math.min(a.g.length, 1000);
        var c = ["count=" + b];
        var d;
        if (a.pb > 6 && b > 0) {
            d = a.g[0].b;
            c.push("ofs=" + d);
        } else {
            d = 0;
        }
        for (var e = 0; e < b; e++) {
            var f = a.g[e].b;
            var k = a.g[e].map;
            var f = a.pb <= 6 ? e : f - d;
            try {
                Od(k, function (a, b) {
                    c.push("req" + f + "_" + b + "=" + encodeURIComponent(a));
                });
            } catch (m) {
                c.push("req" + f + "_type=" + encodeURIComponent("_badmap"));
            }
        }
        a.i = a.i.concat(a.g.splice(0, b));
        return c.join("&");
    }
    function sl(a) {
        if (!a.ca && !a.Ta) {
            a.F = 1;
            a.Ta = Gk(v(a.Le, a), 0);
            a.Pb = 0;
        }
    }
    function tl(a) {
        if (a.ca || a.Ta || a.Pb >= 3) {
            return p;
        }
        a.b.debug("Going to retry GET");
        a.F++;
        a.Ta = Gk(v(a.Le, a), ul(a, a.Pb));
        a.Pb++;
        return l;
    }
    r.Le = function () {
        this.Ta = n;
        this.b.debug("Creating new HttpRequest");
        this.ca = new mk(this, this.b, this.j, "rpc", this.F);
        this.ca.mb = n;
        this.ca.nd = 0;
        var a = this.je.Q();
        ji(a, "RID", "rpc");
        ji(a, "SID", this.j);
        ji(a, "CI", this.Kc ? "0" : "1");
        ji(a, "AID", this.Jb);
        ql(this, a);
        if (!E || Rc(10)) {
            ji(a, "TYPE", "xmlhttp");
            sk(this.ca, a, l, this.Lc, p);
        } else {
            ji(a, "TYPE", "html");
            var b = this.ca;
            var c = Boolean(this.Lc);
            b.Ob = 3;
            b.Xa = mi(a.Q());
            Fk(b, c);
        }
        this.b.debug("New Request created");
    };
    function Wk(a, b, c) {
        a.b.debug("Test Connection Finished");
        a.Kc = c;
        a.Ra = b.wb;
        a.b.debug("connectChannel_()");
        a.Ah(1, 0);
        a.Hc = Rk(a, a.pd);
        ol(a);
    }
    function Yk(a, b) {
        a.b.debug("Test Connection Failed");
        a.Ra = b.wb;
        Vk(a, 2);
    }
    r.Re = function (a, b) {
        if (this.e != 0 && (this.ca == a || this.qa == a)) {
            this.Ra = a.bc;
            if (this.qa == a && this.e == 3) {
                if (this.pb > 7) {
                    var c;
                    try {
                        c = this.k.parse(b);
                    } catch (d) {
                        c = n;
                    }
                    if (fa(c) && c.length == 3) {
                        var e = c;
                        if (e[0] == 0) {
                            this.b.debug("Server claims our backchannel is missing.");
                            t: if (this.Ta) {
                                this.b.debug("But we are currently starting the request.");
                            } else {
                                if (this.ca) {
                                    if (this.ca.dc + 3000 < this.qa.dc) {
                                        ml(this);
                                        Ik(this.ca);
                                        this.ca = n;
                                    } else {
                                        break t;
                                    }
                                }
                                tl(this);
                                Ck();
                            }
                        } else {
                            this.pe = e[1];
                            c = this.pe - this.Jb;
                            if (c > 0) {
                                e = e[2];
                                this.b.debug(e + " bytes (in " + c + " arrays) are outstanding on the BackChannel");
                                if (e < 37500 && this.Kc && this.Pb == 0 && !this.xb) {
                                    this.xb = Gk(v(this.vg, this), 6000);
                                }
                            }
                        }
                    } else {
                        this.b.debug("Bad POST response data returned");
                        Vk(this, 11);
                    }
                } else if (b != "y2f%") {
                    this.b.debug("Bad data returned - missing/invald magic cookie");
                    Vk(this, 11);
                }
            } else {
                if (this.ca == a) {
                    ml(this);
                }
                if (!kb(b)) {
                    c = this.k.parse(b);
                    fa(c);
                    for (e = 0; e < c.length; e++) {
                        var f = c[e];
                        this.Jb = f[0];
                        f = f[1];
                        if (this.e == 2) {
                            if (f[0] == "c") {
                                this.j = f[1];
                                this.Lc = f[2];
                                f = f[3];
                                if (f != n) {
                                    this.pb = f;
                                } else {
                                    this.pb = 6;
                                }
                                this.e = 3;
                                if (this.oa) {
                                    this.oa.oe(this);
                                }
                                this.je = Xk(this, this.Lc, this.pd);
                                sl(this);
                            } else if (f[0] == "stop") {
                                Vk(this, 7);
                            }
                        } else if (this.e == 3) {
                            if (f[0] == "stop") {
                                Vk(this, 7);
                            } else if (f[0] != "noop" && this.oa) {
                                this.oa.ne(this, f);
                            }
                            this.Pb = 0;
                        }
                    }
                }
            }
        }
    };
    r.vg = function () {
        if (this.xb != n) {
            this.xb = n;
            Ik(this.ca);
            this.ca = n;
            tl(this);
            Ck();
        }
    };
    function ml(a) {
        if (a.xb != n) {
            s.clearTimeout(a.xb);
            a.xb = n;
        }
    }
    r.Gc = function (a) {
        this.b.debug("Request complete");
        var b;
        if (this.ca == a) {
            ml(this);
            this.ca = n;
            b = 2;
        } else if (this.qa == a) {
            this.qa = n;
            b = 1;
        } else {
            return;
        }
        this.Ra = a.bc;
        if (this.e != 0) {
            if (a.Ha) {
                if (b == 1) {
                    w();
                    Vj(hl, new jl(hl));
                    ol(this);
                    this.i.length = 0;
                } else {
                    sl(this);
                }
            } else {
                var c = a.nb;
                if (c == 3 || c == 7 || (c == 0 && this.Ra > 0)) {
                    this.b.debug("Not retrying due to error type");
                } else {
                    this.b.debug("Maybe retrying, last error: " + nk(c, this.Ra));
                    var d;
                    if ((d = b == 1)) {
                        if (this.qa || this.ab) {
                            d = p;
                        } else if (this.e == 1 || this.fc >= 2) {
                            d = p;
                        } else {
                            this.b.debug("Going to retry POST");
                            this.ab = Gk(v(this.ue, this, a), ul(this, this.fc));
                            this.fc++;
                            d = l;
                        }
                    }
                    if (d || (b == 2 && tl(this))) {
                        return;
                    }
                    this.b.debug("Exceeded max number of retries");
                }
                this.b.debug("Error: HTTP request failed");
                switch (c) {
                    case 1:
                        Vk(this, 5);
                        break;
                    case 4:
                        Vk(this, 10);
                        break;
                    case 3:
                        Vk(this, 6);
                        break;
                    case 7:
                        Vk(this, 12);
                        break;
                    default:
                        Vk(this, 2);
                }
            }
        }
    };
    function ul(a, b) {
        var c = 5000 + Math.floor(Math.random() * 10000);
        if (!a.oa) {
            a.b.debug("Inactive channel");
            c *= 2;
        }
        return c * b;
    }
    r.Ah = function (a) {
        if (!Lb(arguments, this.e)) {
            g(Error("Unexpected channel state: " + this.e));
        }
    };
    function Vk(a, b) {
        a.b.info("Error code " + b);
        if (b == 2 || b == 9) {
            var c = n;
            if (a.oa) {
                c = n;
            }
            var d = v(a.Dh, a);
            if (!c) {
                c = new Xh("//www.google.com/images/cleardot.gif");
                mi(c);
            }
            Ok(c.toString(), 10000, d);
        } else {
            Ck();
        }
        vl(a, b);
    }
    r.Dh = function (a) {
        if (a) {
            this.b.info("Successfully pinged google.com");
            Ck();
        } else {
            this.b.info("Failed to ping google.com");
            Ck();
            vl(this, 8);
        }
    };
    function vl(a, b) {
        a.b.debug("HttpChannel: error - " + b);
        a.e = 0;
        if (a.oa) {
            a.oa.De(a, b);
        }
        wl(a);
        ll(a);
    }
    function wl(a) {
        a.e = 0;
        a.Ra = -1;
        if (a.oa) {
            if (a.i.length == 0 && a.g.length == 0) {
                a.oa.ud(a);
            } else {
                a.b.debug("Number of undelivered maps, pending: " + a.i.length + ", outgoing: " + a.g.length);
                var b = Rb(a.i);
                var c = Rb(a.g);
                a.i.length = 0;
                a.g.length = 0;
                a.oa.ud(a, b, c);
            }
        }
    }
    function Rk(a, b) {
        var c = Uk(a, n, b);
        a.b.debug("GetForwardChannelUri: " + c);
        return c;
    }
    function Xk(a, b, c) {
        b = Uk(a, a.Jc() ? b : n, c);
        a.b.debug("GetBackChannelUri: " + b);
        return b;
    }
    function Uk(a, b, c) {
        var d = c instanceof Xh ? c.Q() : new Xh(c, h);
        if (d.Sb != "") {
            if (b) {
                Zh(d, b + "." + d.Sb);
            }
            $h(d, d.uc);
        } else {
            var e = window.location;
            var d = ni(e.protocol, b ? b + "." + e.hostname : e.hostname, e.port, c);
        }
        if (a.qc) {
            Od(a.qc, function (a, b) {
                ji(d, b, a);
            });
        }
        ji(d, "VER", a.pb);
        ql(a, d);
        return d;
    }
    r.qd = function (a) {
        if (a) {
            g(Error("Can't create secondary domain capable XhrIo object."));
        }
        a = new Zk();
        a.Qa = p;
        return a;
    };
    function Gk(a, b) {
        if (!ia(a)) {
            g(Error("Fn must not be null and must be a function"));
        }
        return s.setTimeout(function () {
            a();
        }, b);
    }
    r.Ca = function () {
        Vj(hl, new kl(hl));
    };
    function Ck() {
        Vj(hl, new il(hl));
    }
    r.Jc = function () {
        return !!E && !Rc(10);
    };
    function xl() {}
    r = xl.prototype;
    r.oe = function () {};
    r.ne = function () {};
    r.De = function () {};
    r.ud = function () {};
    r.Ef = function () {
        return {};
    };
    function yl(a, b) {
        Zj.call(this);
        if (ia(a)) {
            if (b) {
                a = v(a, b);
            }
        } else if (a && ia(a.handleEvent)) {
            a = v(a.handleEvent, a);
        } else {
            g(Error("Invalid listener argument"));
        }
        this.H = a;
        Ij(this, "tick", v(this.B, this));
        this.stop();
        bk(this, 5000 + Math.random() * 20000);
    }
    y(yl, Zj);
    yl.prototype.B = function () {
        if (this.b > 500) {
            var a = this.b;
            if (a * 2 < 240000) {
                a *= 2;
            }
            bk(this, a);
        }
        this.H();
    };
    function zl(a, b) {
        this.action = a;
        this.params = b || n;
    }
    function Al(a, b) {
        this.k = a;
        this.j = b;
        this.g = new Pg();
        this.e = new yl(this.ug, this);
        this.b = n;
    }
    y(Al, xl);
    r = Al.prototype;
    r.Ic = "";
    r.Mc = p;
    r.wd = p;
    r.debug = function () {};
    r.ga = function (a, b, c) {
        this.g.ga(a, b, c);
    };
    r.Sa = function (a, b, c) {
        this.g.Sa(a, b, c);
    };
    r.L = function (a, b) {
        this.g.L.apply(this.g, arguments);
    };
    r.connect = function (a, b, c) {
        if (!this.b || this.b.e != 2) {
            this.Ic = "";
            this.e.stop();
            this.i = a || n;
            this.Mc = !!b;
            a = this.k + "/test";
            b = this.k + "/bind";
            var d = new fl("1", c ? c.firstTestResults : n, c ? c.secondTestResults : n);
            var e = this.b;
            if (e) {
                e.oa = n;
            }
            d.oa = this;
            this.b = d;
            if (e) {
                if (e.e == 3 || nl(e) != 0) {
                    this.debug("BrowserChannelServices.Channel: unexpected reconnect state: " + e.e);
                }
                this.b.connect(a, b, this.j, e.j, e.Jb);
            } else if (c) {
                this.b.connect(a, b, this.j, c.sessionId, c.arrayId);
            } else {
                this.b.connect(a, b, this.j);
            }
        }
    };
    function Bl(a) {
        a.wd = l;
        a.e.stop();
        if (a.b && a.b.e != 0) {
            var b = a.b;
            b.b.debug("disconnect()");
            ll(b);
            if (b.e == 3) {
                var c = b.ec++;
                var d = b.Hc.Q();
                ji(d, "SID", b.j);
                ji(d, "RID", c);
                ji(d, "TYPE", "terminate");
                ql(b, d);
                c = new mk(b, b.b, b.j, c, h);
                c.Ob = 2;
                c.Xa = mi(d.Q());
                new Image().src = c.Xa;
                c.dc = w();
                tk(c);
            }
            wl(b);
        }
        a.wd = p;
    }
    r.sendMessage = function (a, b) {
        if (!this.b || this.b.e == 0 || (this.b.e != 2 && this.b.e != 3 && !this.e.g)) {
            this.debug("Ignoring message: " + a);
        } else {
            var c = {
                _sc: a
            };
            if (b) {
                qc(c, b);
            }
            this.debug("Sending message: " + gh(c));
            var d = this.b;
            if (d.e == 0) {
                g(Error("Invalid operation: sending map when state is closed"));
            }
            if (d.g.length == 1000) {
                gh(c);
            }
            d.g.push(new gl(d.Cg++, c));
            if (d.e == 2 || d.e == 3) {
                ol(d);
            }
        }
    };
    r.oe = function () {
        var a = this.e;
        a.stop();
        bk(a, 5000 + Math.random() * 20000);
        this.i = n;
        this.Mc = p;
        this.L("onStateOpened");
    };
    r.De = function (a, b) {
        var c = b == 2 && this.b.Ra == 401;
        if (b != 4 && !c) {
            if (b == 6) {
                c = this.e;
                c.stop();
                bk(c, 500);
            }
            this.e.start();
        }
        this.L("onError", b);
    };
    r.ud = function () {
        this.L("onStateClosed");
    };
    r.Ef = function () {
        var a = {
            v: 2
        };
        if (this.Ic) {
            a.gsessionid = this.Ic;
        }
        if (this.wd || this.Mc) {
            a.ui = "true";
        }
        if (this.i) {
            qc(a, this.i);
        }
        return a;
    };
    r.ne = function (a, b) {
        this.debug("Channel received array: " + b);
        if (b[0] == "S") {
            this.Ic = b[1];
        } else {
            this.g.L("onMessage", new zl(b[0], b[1]));
        }
    };
    r.ug = function () {
        this.e.stop();
        if (nl(this.b) != 0) {
            this.e.start();
        } else {
            this.connect(this.i, this.Mc);
        }
    };
    function Cl(a) {
        this.na = [];
        this.index = -1;
        Dl(this);
        if (a) {
            this.screen = new Ki(a.screen);
            this.na = a.videoIds;
            this.index = a.index;
            this.b = a.playerState;
            this.volume = a.volume;
            this.e = a.trackData;
            this.i = a.playerTime;
            this.g = a.playerTimeAt;
        }
    }
    function Dl(a) {
        a.volume = -1;
        a.e = {};
        a.b = -1;
        a.i = 0;
        a.g = w();
    }
    function El(a) {
        return a.na[a.index];
    }
    function Fl(a, b) {
        var c = a.index;
        a.index = Db(a.na, b);
        if (c != a.index) {
            Dl(a);
        }
    }
    function Gl(a, b, c) {
        c = c || El(a);
        if (Vb(a.na, b) && c == El(a)) {
            return p;
        }
        a.na = Rb(b);
        Fl(a, c);
        return l;
    }
    Cl.prototype.add = function (a, b) {
        if (a && !Lb(this.na, a)) {
            if (!b || (this.index > -1 && this.index >= this.na.length - 1)) {
                this.na.push(a);
            } else {
                this.na.splice(this.index + 1, 0, a);
            }
            return l;
        } else {
            return p;
        }
    };
    Cl.prototype.remove = function (a) {
        var b = El(this);
        if (Ob(this.na, a)) {
            this.index = Db(this.na, b);
            return l;
        } else {
            return p;
        }
    };
    function Hl(a) {
        var b = {};
        b.screen = Li(a.screen);
        b.videoIds = a.na;
        b.index = a.index;
        b.playerState = a.b;
        b.volume = a.volume;
        b.trackData = a.e;
        b.playerTime = a.i;
        b.playerTimeAt = a.g;
        return b;
    }
    function Il() {
        kj.call(this);
        this.X = Vi(fj());
        this.e = [];
        this.b = [];
        var a = Vi(gj());
        Jl(this, a);
        Kl(this, Ri(pj));
        if (this.b.length == 0) {
            a = Ri(ij());
            Kl(this, a);
        }
        Ll(this);
        this.Ce();
        this.Tc();
        var b = mj();
        if (!b) {
            var c = w() + 60000;
            var d = ve(function () {
                if ((b = mj()) || w() > c) {
                    xe(d);
                }
            }, 1000);
        }
    }
    y(Il, kj);
    var Ml = [2000, 2000, 1000, 1000, 1000, 2000, 2000, 5000, 10000, 15000, 20000];
    r = Il.prototype;
    r.Ud = NaN;
    function Nl(a) {
        var b = navigator.userAgent;
        if (b.search("MSIE") >= 0 && ((b = b.match(/MSIE ([\d.]+)/)[1]), zb(b, "10.0") < 0)) {
            return a;
        }
        b = Yf(document.location.href);
        return Wf("https", n, b[3], n, a);
    }
    function Ll(a) {
        a.ga("appScreenChange", a.Ni, a);
        V(
            "yt-remote-dial-device-list-update",
            function (a) {
                Kl(this, a);
                if (a.length != 0) {
                    this.Tc();
                }
            },
            a
        );
        V("yt-remote-dial-device-status-update", a.Oi, a);
    }
    r.Ce = function () {
        Ol(this);
        P(v(this.Ce, this), 86400000);
    };
    r.Tc = function () {
        we(this.Ud);
        this.Ud = NaN;
        var a = p;
        if (this.X.length != 0) {
            Pl(this);
            a = l;
        }
        var b = Ri(pj);
        if (b.length != 0) {
            Kl(this, b);
            a = l;
        }
        if (a) {
            this.Ud = P(v(this.Tc, this), 10000);
        }
    };
    r.Ni = function () {
        var a = Eb(
            this.X,
            function (a) {
                return !!Yi(this.e, a);
            },
            this
        );
        Jl(this, a);
        Kl(this, Ri(pj));
        if (this.X.length != 0 || this.b.length != 0) {
            this.Tc();
        }
    };
    function Ql(a, b) {
        return Eb(
            b,
            function (a) {
                if (a.Ea) {
                    a = Rl(this, a.Ea);
                    return !!a && a.status != "STOPPED";
                } else {
                    return l;
                }
            },
            a
        );
    }
    function Kl(a, b) {
        z(
            b,
            function (a) {
                var b = Zi(this.X, a.id);
                if (b) {
                    a.name = b.name;
                }
            },
            a
        );
        hj(Qi(b));
        var c = !Vb(a.b, b, Si);
        a.b = b;
        Jl(a, a.e);
        if (c) {
            a.L("onlineReceiverChange");
        }
    }
    r.Oi = function (a) {
        var b = Ti(this.b, a.id);
        if (b) {
            b.status = a.status;
        }
        Jl(this, this.e);
    };
    function Jl(a, b, c) {
        b = Ql(a, b);
        var d = !Vb(a.e, b, Xi);
        if (d || c) {
            c = Ui(b);
            Fi("yt-remote-online-screens", c, 60);
        }
        if (d) {
            a.e = b;
            a.L("onlineReceiverChange");
        }
    }
    function Sl(a) {
        var b = [];
        var c = {};
        z(a.X, function (a) {
            c[a.Ma] = a;
            b.push(a.Ma);
        });
        a = {
            method: "POST",
            K: {
                lounge_token: b.join(",")
            },
            S: a,
            C: function (a, b) {
                var f = [];
                z(b.screens || [], function (a) {
                    if (a.status == "online") {
                        f.push(c[a.loungeToken]);
                    }
                });
                Jl(this, f, l);
            }
        };
        X(Nl("/api/lounge/pairing/get_screen_availability"), a);
    }
    function Ol(a) {
        var b = Fb(a.X, function (a) {
            return a.Oa;
        });
        if (b.length != 0) {
            X(Nl("/api/lounge/pairing/get_lounge_token_batch"), {
                K: {
                    screen_ids: b.join(",")
                },
                method: "POST",
                S: a,
                C: function (a, b) {
                    z(
                        b.screens || [],
                        function (a) {
                            var b = Ib(this.X, function (b) {
                                return b.Oa == a.screenId;
                            });
                            if (b) {
                                b.Ma = a.loungeToken;
                            }
                        },
                        this
                    );
                    this.X = Eb(this.X, function (a) {
                        return !!a.Ma;
                    });
                    Tl(this);
                    Sl(this);
                }
            });
        }
    }
    function Pl(a) {
        var b = a.X;
        var c = Vi(fj());
        a.X = c.length > 0 ? c : a.X;
        if (!Vb(a.X, b, Xi)) {
            a.L("appScreenChange");
        }
        if (a.X.length != 0) {
            if (
                Ib(a.X, function (a) {
                    return !a.Ma;
                })
            ) {
                Ol(a);
            } else {
                Sl(a);
            }
        }
    }
    function Tl(a) {
        if (a.X.length > 5) {
            a.X = a.X.slice(a.X.length - 5);
        }
        var b = Vi(fj());
        if (!Vb(a.X, b, Xi)) {
            b = Ui(a.X);
            Fi("yt-remote-app-screens", b, 31536000);
            a.L("appScreenChange");
        }
    }
    function Ul(a, b) {
        var c = Jb(a.X, function (a) {
            return Wi(b, a);
        });
        if (c < 0) {
            a.X.push(b);
            a.e.push(b);
        } else {
            a.X[c] = b;
        }
        Tl(a);
    }
    r.Ke = function (a, b, c) {
        if (!(b >= Ml.length)) {
            X(Nl("/api/lounge/pairing/get_screen"), {
                method: "POST",
                K: {
                    pairing_code: c
                },
                S: this,
                C: function (b, c) {
                    var f = new Ki(c.screen);
                    f.name = a.name;
                    f.Ea = a.id;
                    Ul(this, f);
                },
                onError: function () {
                    P(v(this.Ke, this, a, b + 1, c), Ml[b]);
                }
            });
        }
    };
    function Vl(a, b, c) {
        var d = Ti(a.b, b);
        if (d) {
            var e = Ni();
            var f = tj(b);
            var k = nj();
            if (f && k) {
                if (b in rj) {
                    k.stopActivity(rj[b], ba);
                    delete rj[b];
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
                k.launch(b, pa(qj, f));
            }
            P(v(a.Ke, a, d, 0, e), Ml[0]);
        }
    }
    function Rl(a, b) {
        var c = Ti(a.b, b);
        if (!c) {
            var d = Zi(a.X, b);
            if (d) {
                c = Ti(a.b, d.Ea);
            }
        }
        return c;
    }
    function Wl() {
        kj.call(this);
        Ji();
        this.i = new Il();
        var a = Ii("yt-remote-device-id");
        if (!a) {
            a = Ni();
            Fi("yt-remote-device-id", a, 31536000);
        }
        this.e = new Al("/api/lounge/bc", {
            device: "REMOTE_CONTROL",
            id: a,
            name: "Desktop",
            app: "youtube-desktop"
        });
        this.b = n;
        this.k = [];
        this.e.ga("onStateOpened", this.Bg, this);
        this.e.ga("onStateClosed", this.re, this);
        this.e.ga("onError", this.zg, this);
        this.e.ga("onMessage", this.Ag, this);
        this.i.ga("appScreenChange", this.yg, this);
    }
    y(Wl, kj);
    r = Wl.prototype;
    r.Vc = NaN;
    r.Od = NaN;
    function Xl() {
        var a = Ii(aj("yt-remote-session-screen"));
        if (a) {
            return new Ki(a);
        } else {
            return n;
        }
    }
    function Yl(a, b) {
        if (b == "playerChange" && isNaN(NaN)) {
            a.L("playerChange");
        }
        if (b == "playlistChange" && isNaN(NaN)) {
            a.L("playlistChange");
        }
    }
    function Zl(a, b) {
        a.g = b;
        a.e.j.loungeIdToken = b ? b.Ma : "";
    }
    r.connect = function (a) {
        var b = Zi(this.i.e, a.key);
        if (b) {
            $l(this, b);
        } else if ((a = Rl(this.i, a.key))) {
            am(this, a);
        } else {
            P(
                v(function () {
                    this.L("connectionError");
                }, this),
                0
            );
        }
    };
    function bm(a) {
        var b = {};
        if (a.j) {
            var b = a.j.b();
            var c = b[a.j.e()];
            var b = {
                method: "setPlaylist",
                params: gh({
                    videoIds: b.join(","),
                    videoId: c,
                    videoSources: a.j.i().join(","),
                    currentTime: a.j.g()
                })
            };
        }
        return b;
    }
    function $l(a, b) {
        var c = Xl();
        if (c && !Wi(b, c)) {
            cm(a);
        } else {
            dm(a);
        }
        a.b = n;
        Zl(a, b);
        a.e.connect(bm(a), l, Ii(aj("yt-remote-session-browser-channel")));
        em(a);
    }
    function am(a, b) {
        fm(a);
        gm(a);
        if (a.j) {
            var c = a.j.b()[a.j.e()];
            Vl(a.i, b.id, c);
        } else {
            Vl(a.i, b.id);
        }
        a.H = b;
        hm(a);
    }
    r.lf = function () {
        var a = Zi(this.i.e, this.H.id);
        if (a) {
            fm(this);
            $l(this, a);
        }
    };
    function cm(a) {
        gm(a);
        cj();
        Bl(a.e);
    }
    function gm(a) {
        if (
            !Ib(a.k, function (a) {
                return a.type == "REMOTE_CONTROL";
            })
        ) {
            if (a.H) {
                uj(a.H.id);
                a.H = n;
            } else if (a.g && a.g.Ea) {
                uj(a.g.Ea);
            }
        }
    }
    function dm(a) {
        if (a.g) {
            bj(Li(a.g));
        }
        Bl(a.e);
    }
    function im(a) {
        return !!a.g && isNaN(a.Vc);
    }
    function em(a) {
        a.Vc = P(
            v(function () {
                this.b = n;
                jm(this);
                this.L("connectionError");
            }, a),
            10000
        );
    }
    function jm(a) {
        we(a.Vc);
        a.Vc = NaN;
    }
    function hm(a) {
        a.Od = P(
            v(function () {
                fm(this);
                this.L("connectionError");
            }, a),
            20000
        );
        a.i.ga("onlineReceiverChange", a.lf, a);
    }
    function fm(a) {
        we(a.Od);
        a.Od = NaN;
        a.i.Sa("onlineReceiverChange", a.lf, a);
    }
    r.Bg = function () {
        bj(Li(this.g));
        if (!im(this) && this.b) {
            jm(this);
            this.L("connectionChange", l);
            this.e.sendMessage("getNowPlaying");
        }
    };
    r.re = function () {
        var a = {
            firstTestResults: [""],
            secondTestResults: !this.e.b.Kc,
            sessionId: this.e.b.j,
            arrayId: this.e.b.Jb
        };
        Fi(aj("yt-remote-session-browser-channel"), a, 30);
        a = im(this);
        Zl(this, n);
        if (a) {
            this.L("connectionChange", p);
            if (this.b) {
                dj(Hl(this.b));
            }
        }
    };
    r.zg = function () {
        this.re();
        jm(this);
        this.L("connectionError");
    };
    function km(a, b) {
        switch (b.action) {
            case "loungeStatus":
                var c = eh(b.params.devices);
                a.k = Fb(c, function (a) {
                    return new lj(a);
                });
                break;
            case "loungeScreenDisconnected":
                Pb(a.k, function (a) {
                    return a.type == "LOUNGE_SCREEN";
                });
                break;
            case "remoteConnected":
                var d = new lj(eh(b.params.device));
                if (
                    !Ib(a.k, function (a) {
                        if (!d) {
                            return p;
                        } else {
                            return a.id == d.id;
                        }
                    })
                ) {
                    Nb(a.k, d);
                }
                break;
            case "remoteDisconnected":
                d = new lj(eh(b.params.device));
                Pb(a.k, function (a) {
                    if (!d) {
                        return p;
                    } else {
                        return a.id == d.id;
                    }
                });
        }
    }
    function lm(a, b) {
        var c = p;
        if (b.action == "loungeStatus") {
            c = !!Ib(a.k, function (a) {
                return a.type == "LOUNGE_SCREEN";
            });
        } else if (b.action == "loungeScreenConnected") {
            c = l;
        } else if (b.action == "loungeScreenDisconnected") {
            c = p;
        } else {
            return;
        }
        if (c != im(a)) {
            if (c) {
                jm(a);
                a.b = new Cl();
                a.b.screen = a.g;
                a.L("connectionChange", l);
                a.e.sendMessage("getNowPlaying");
            } else {
                cm(a);
            }
        }
    }
    r.Ag = function (a) {
        km(this, a);
        lm(this, a);
        if (im(this)) {
            var b = p;
            var c = p;
            var d;
            var e;
            var f;
            var k;
            var m;
            if (a.params) {
                d = a.params.videoId || a.params.video_id;
                e = a.params.videoIds || a.params.video_ids;
                f = a.params.state;
                k = a.params.currentTime || a.params.current_time;
                m = a.params.volume;
            }
            if (a.action == "onSubtitlesTrackChanged") {
                if (d == El(this.b)) {
                    delete a.params.videoId;
                    if (nc(a.params)) {
                        this.b.e = n;
                    } else {
                        this.b.e = a.params;
                    }
                    Yl(this, "playerChange");
                }
            } else if (El(this.b) || a.action != '"onStateChange"') {
                if ((a.action == "playlistModified" || a.action == "nowPlayingPlaylist") && !e) {
                    Gl(this.b, []);
                    b = l;
                } else {
                    if (!d && (a.action == "nowPlaying" || a.action == "nowPlayingPlaylist")) {
                        Fl(this.b, "");
                        b = l;
                    } else if (d) {
                        if (d != El(this.b)) {
                            b = l;
                        }
                    } else {
                        d = El(this.b);
                    }
                    if (e) {
                        e = e.split(",");
                        if (Gl(this.b, e, d)) {
                            b = l;
                        }
                    }
                }
                if (this.b.add(d)) {
                    this.e.sendMessage("getPlaylist");
                }
                if (d) {
                    Fl(this.b, d);
                }
                if (b) {
                    Yl(this, "playlistChange");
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
                    c.g = w();
                    c = l;
                }
                if (m) {
                    a = parseInt(m, 10);
                    if (!isNaN(a)) {
                        c = c || this.b.volume != a;
                        this.b.volume = a;
                    }
                }
                if (c) {
                    Yl(this, "playerChange");
                }
            }
        }
    };
    r.yg = function () {
        var a = Vi(fj());
        var b = Xl();
        if (b) {
            if ((a = Yi(a, b))) {
                if (!Xi(a, b)) {
                    bj(Li(a));
                }
            } else {
                cj();
            }
        }
        b = Xl();
        if ((a = (a = Ii(aj("yt-remote-session-player-context"))) ? new Cl(a) : n)) {
            if (Wi(a.screen, b)) {
                if (!Xi(a.screen, b)) {
                    a.screen = b;
                    dj(Hl(a));
                }
            } else {
                ej();
            }
        }
        b = Vi(fj());
        if (this.g) {
            if ((b = Yi(b, this.g))) {
                if (!Xi(b, this.g)) {
                    Zl(this, b);
                    if (this.b) {
                        this.b.screen = b;
                        dj(Hl(this.b));
                    }
                }
            } else {
                cm(this);
                this.b = n;
                ej();
            }
        }
    };
    function mm() {
        Wl.call(this);
        S(window, "unload", v(this.N, this));
        S(window, "beforeunload", v(this.N, this));
    }
    y(mm, Wl);
    ca(mm);
    mm.prototype.N = function () {
        dm(this);
    };
    function nm(a, b) {
        var c = $f(a);
        if (c == $f(window.location.href) || (!c && a.lastIndexOf("/", 0) == 0)) {
            c = bg(a);
            if ((c = cg(c))) {
                var d = 0;
                for (var e = 0; e < c.length; ++e) {
                    d = d * 31 + c.charCodeAt(e);
                    d %= 4294967296;
                }
                c = "s_tempdata-" + d;
                d = b ? ng(b) : "";
                lf(c, d, 5);
            }
        }
    }
    var om = {};
    function pm(a, b, c) {
        a = F(a);
        if (!a) {
            return n;
        }
        b = zg(b);
        var d = "player" + ka(a);
        var e = om[d];
        if (e) {
            if (F(e.g) && F(e.g).loadVideoByPlayerVars) {
                qm(e, b);
            } else {
                e.Zd();
                e = n;
            }
        }
        if (!e) {
            e = new rm(a, d, b, c);
            om[d] = e;
            P(function () {
                e.Ec();
                W("player-added", e.e);
            }, 0);
        }
        return e.e;
    }
    function sm(a, b, c) {
        return pm(a, b, {
            force: c
        });
    }
    function tm(a) {
        if ((a = F(a))) {
            a = "player" + ka(a);
            var b = om[a];
            if (b) {
                b.dispose();
            }
            om[a] = n;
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
    function um(a) {
        a = om[a];
        if (!a.H) {
            a.H = l;
            var b = F(a.g);
            // backtube: the 2009 to 2011 Flash players have no getApiInterface().
            for (var c = b.getApiInterface ? b.getApiInterface() : backtube$legacyFlashApi, d = 0; d < c.length; d++) {
                var e = c[d];
                if (!b[e]) {
                    continue; // backtube: not in this player
                }
                if (e == "addEventListener") {
                    a.N = v(b[e], b);
                } else if (e == "destroy") {
                    a.pa = v(b[e], b);
                } else if (e == "removeEventListener") {
                    a.za = v(b[e], b);
                } else {
                    a.e[e] = v(b[e], b);
                }
            }
            for (var f in a.j) {
                a.N(f, a.j[f]);
            }
            a.Cc("onTabOrderChange", v(a.Jg, a));
            a.Cc("onNavigate", v(a.Lg, a));
            if (a.i == "flash") {
                a.Cc("onRemoteReceiverSelected", v(a.Kg, a));
            }
            mm.getInstance().i.ga("onlineReceiverChange", a.ae, a);
            if (a.la) {
                a.la(a.e);
            }
            a.Z.L("onReady", a.e);
        }
        W("player-ready", a.e);
    }
    function rm(a, b, c, d) {
        this.Ga = this.k = a;
        this.cc = b;
        this.e = {
            addEventListener: v(this.Cc, this),
            removeEventListener: v(this.hg, this),
            destroy: v(this.Zd, this),
            getPlayerType: v(this.fg, this),
            writePlayer: v(this.Ec, this),
            isReady: v(this.gg, this)
        };
        this.pa = this.za = this.N = n;
        this.Z = new Pg();
        Ng(this, pa(Og, this.Z));
        this.j = {};
        this.H = this.ia = p;
        this.la = this.Dc = this.g = this.B = this.b = n;
        this.i = "flash";
        this.Qa = {};
        this.md = ["onReady"];
        vm(this, c, d);
        if ((a = this.b.attrs.width)) {
            this.k.style.width = Nf(Number(a) || a, l);
        }
        if ((a = this.b.attrs.height)) {
            Of(this.k, Number(a) || a);
        }
        zf(this.k, "overflow", "hidden");
    }
    y(rm, Mg);
    function vm(a, b, c) {
        a.b = b.Q();
        a.g = a.b.attrs.id;
        if (a.k.id == a.g) {
            a.g = a.g + "-player";
            a.b.attrs.id = a.g;
        }
        a.Dc = a.b.args.el;
        a.B = c || n;
        if (!(b = a.b.args.eurl)) {
            b = document.location.toString();
            b =
                b.indexOf("/embed/") != -1
                    ? (document.referrer && document.referrer.substring(0, 128)) || "unknown"
                    : b;
        }
        a.b.args.eurl = b;
        a.b.args.enablejsapi = "1";
        a.b.args.playerapiid = a.cc;
        if (!Wh() || (!t("yt.player.Application") && !a.b.assets.js)) {
            a.b.args.html5_unavailable = "1";
            a.b.disable.html5 = l;
        }
        a.b.fallback = v(a.ye, a);
        if (!a.la) {
            a.la = wm(a, a.b.args.jsapicallback || "onYouTubePlayerReady");
        }
        a.b.args.jsapicallback = "ytPlayerOnYouTubePlayerReady";
    }
    function qm(a, b) {
        vm(a, b);
        if (b.args.autoplay != "0") {
            a.e.loadVideoByPlayerVars(a.b.args);
        } else {
            a.e.cueVideoByPlayerVars(a.b.args);
        }
    }
    r = rm.prototype;
    r.Kg = function (a) {
        var b = jj();
        if (Oi(b, a) && this.i != "html5") {
            mm.getInstance();
            Fi("yt-remote-delayed-connect-key", a);
            this.Ec("html5");
        }
    };
    r.ye = function (a) {
        a = zg(a || this.b);
        var b = l;
        if (this.i == "flash") {
            a.disable.flash = l;
            if (this.ia) {
                b = p;
            }
        } else if (this.i == "html5") {
            if (a.disable.flash) {
                b = p;
            } else {
                a.args.autoplay = 1;
                a.args.html5_unavailable = "1";
                a.disable.html5 = l;
            }
        }
        if (b) {
            vm(this, a);
            this.Ec();
        }
    };
    r.Ec = function (a) {
        if (!this.F) {
            if (!a) {
                a = !!this.b.disable.html5;
                var b = !!this.b.disable.flash;
                a = (this.b.html5 || b) && !a ? "html5" : b ? "unsupported" : "flash";
            }
            (a == "flash" ? this.zh : a == "html5" ? this.Be : this.yh).call(this);
        }
    };
    r.Be = function () {
        this.i = "html5";
        var a = this.b.Q();
        var b = t("yt.player.Application");
        if (b) {
            if (this.B) {
                this.zd();
                this.B = n;
            } else {
                this.ia = p;
                md(this.Ga);
                this.ia = l;
                this.H = p;
                new b(this.Ga, a);
            }
        } else {
            Eh(this.b.assets.js, v(this.Be, this));
        }
    };
    r.zh = function () {
        this.i = "flash";
        var a = this.b.Q();
        a.attrs.width = a.attrs.width || "100%";
        a.attrs.height = a.attrs.height || "100%";
        if (this.B) {
            Lg(a, !!this.B.force, v(this.zd, this));
            this.B = n;
        } else {
            this.H = p;
            Ig(this.Ga, a);
        }
    };
    r.zd = function () {
        var a = F(this.g);
        if (!a || !(a.getApiInterface || a.getPlayerState)) { // backtube: the older players have only the latter
            P(v(this.zd, this), 50);
        } else if (a.hasFallbackHappened && a.hasFallbackHappened()) {
            this.ye();
        } else {
            um(this.cc);
        }
    };
    r.gg = function () {
        return this.H;
    };
    r.ae = function () {
        if (this.e.updateRemoteReceivers) {
            this.e.updateRemoteReceivers(jj());
        }
    };
    r.Cc = function (a, b) {
        var c = wm(this, b);
        if (c) {
            if (!Lb(this.md, a) && !this.j[a]) {
                var d = xm(this, a);
                if (this.N) {
                    this.N(a, d);
                }
            }
            this.Z.ga(a, c);
        }
    };
    r.hg = function (a, b) {
        var c = wm(this, b);
        if (c) {
            this.Z.Sa(a, c);
        }
    };
    function wm(a, b) {
        var c = b;
        if (typeof b == "string") {
            if (a.Qa[b]) {
                return a.Qa[b];
            }
            c = function () {
                var a = t(b);
                if (a) {
                    a.apply(s, arguments);
                }
            };
            a.Qa[b] = c;
        }
        if (!c) {
            return n;
        } else {
            return c;
        }
    }
    function xm(a, b) {
        var c = "ytPlayer" + b + a.cc;
        a.j[b] = c;
        s[c] = function (c) {
            P(function () {
                if (!a.F) {
                    a.Z.L(b, c);
                }
            }, 0);
        };
        return c;
    }
    r.Jg = function (a) {
        a = a ? vd : ud;
        for (var b = a(document.activeElement); b && (b.nodeType != 1 || !(b.focus(), b == document.activeElement));) {
            b = a(b);
        }
    };
    r.Lg = function (a) {
        var b = L("EVENT_ID");
        if (b) {
            nm(a.url, {
                ei: b,
                feature: a.feature
            });
        }
    };
    r.yh = function () {
        var a = ze("PLAYER_FALLBACK_OVERRIDE");
        if (!a) {
            var a = ze(
                "PLAYER_FALLBACK",
                h,
                'The Adobe Flash Player or an HTML5 supported browser is required for video playback. <br> <a href="http://get.adobe.com/flashplayer/">Get the latest Flash Player</a> <br> <a href="/html5">Learn more about upgrading to an HTML5 browser</a>'
            );
            var b = navigator.userAgent.match(/Version\/(\d).*Safari/);
            if (b && parseInt(b[1], 10) >= 5) {
                a = ze(
                    "QUICKTIME_FALLBACK",
                    h,
                    'The Adobe Flash Player or QuickTime is required for video playback. <br> <a href="http://get.adobe.com/flashplayer/">Get the latest Flash Player</a> <br> <a href="http://www.apple.com/quicktime/download/">Get the latest version of QuickTime</a>'
                );
            }
        }
        this.k.innerHTML = '<div class="ytp-fallback"><div class="ytp-fallback-content">' + a + "</div></div>";
        if (this.Dc == "embedded") {
            a = this.k.getElementsByTagName("a");
            for (b = 0; b < a.length; b++) {
                a[b].setAttribute("target", "_blank");
            }
        }
    };
    r.fg = function () {
        return this.i;
    };
    r.Zd = function () {
        ym(this.k);
    };
    r.T = function () {
        this.Qa = n;
        for (var a in this.j) {
            if (this.za) {
                this.za(a, this.j[a]);
            }
            delete s[this.j[a]];
        }
        this.za = this.N = n;
        if (this.pa) {
            this.pa();
            this.pa = n;
        }
        this.e = n;
        this.b = this.b.fallback = n;
        this.ia = p;
        md(this.Ga);
        mm.getInstance().i.Sa("onlineReceiverChange", this.ae, this);
        rm.V.T.call(this);
    };
    var zm = t("yt.player.embed") || pm;
    x("yt.player.embed", zm);
    var Am = t("yt.player.update") || sm;
    x("yt.player.update", Am);
    var ym = t("yt.player.destroy") || tm;
    x("yt.player.destroy", ym);
    if (!t("ytPlayerOnYouTubePlayerReady")) {
        x("ytPlayerOnYouTubePlayerReady", um);
    }
    var Bm = {};
    var Cm = 0;
    function Dm(a, b) {
        if (a) {
            var c = new Image();
            var d = "" + Cm++;
            Bm[d] = c;
            c.onload = c.onerror = function () {
                if (b && Bm[d]) {
                    b();
                }
                delete Bm[d];
            };
            c.src = a;
            c = eval("null");
        }
    }
    function Em(a, b) {
        Fm(h).tick[a] = b || w();
    }
    function Gm(a) {
        return a.responseStart - a.navigationStart;
    }
    function Hm(a) {
        var b = Fm(a).tick;
        var c = Fm(a).info;
        var d = t("yt.timing.reportbuilder_");
        if (d) {
            if ((d = d.apply(n, [b, c, a]))) {
                Im(d);
                Jm(a);
            }
        } else {
            a = L("TIMING_INFO") || {};
            var d = {
                v: 2,
                s: "youtube",
                action: L("TIMING_ACTION")
            };
            var e = b.start;
            delete b.start;
            var f = c.srt;
            delete c.srt;
            if (!f && f !== 0) {
                try {
                    f = Gm(
                        (
                            window.performance ||
                            window.mozPerformance ||
                            window.msPerformance ||
                            window.webkitPerformance
                        ).timing
                    );
                } catch (k) {
                    if (c.pt) {
                        f = c.pt;
                    }
                }
            }
            if (f || f === 0) {
                c.srt = f;
            }
            if (b.vr && b.gv) {
                b.vl = Math.round(b.vr - b.gv + e);
            }
            if (!b.aft) {
                b.aft = b.vr && b.cl && b.cl > b.vr ? b.cl : b.vr ? b.vr : b.ol;
            }
            if (b.aft && b.plev) {
                b.aft = Math.min(b.aft, b.plev);
            }
            for (var m in c) {
                d[m] = c[m];
            }
            for (var q in a) {
                d[q] = a[q];
            }
            var f = {};
            var B = [];
            var I;
            for (I in b) {
                var M = Math.max(Math.round(b[I] - e), 0);
                f[I] = M;
                B.push(I + "." + M);
            }
            d.rt = B.join(",");
            Im(d);
            if ((b = document.getElementById("debug-csi-data"))) {
                var O = [];
                var d = function (a, b) {
                    O.push("<tr><td>" + a + "</td><td>" + b + "</td></tr>");
                };
                for (m in c) {
                    d(m, c[m]);
                }
                for (q in a) {
                    d(q, a[q]);
                }
                for (I in f) {
                    d(I, f[I]);
                }
                b.innerHTML = "<table>" + O.join("") + "</table>";
            }
        }
    }
    function Km(a) {
        var b = L("TIMING_ACTION");
        var c = !!L("TIMING_WFF");
        var d = Fm(a).tick;
        if (b && d.start) {
            if (c && d.vr) {
                Hm(a);
            } else if (!c && (d.ol || d.aft)) {
                Hm(a);
            }
        }
    }
    function Im(a) {
        var b = window.location.protocol == "https:" ? "https://gg.google.com/csi" : "http://csi.gstatic.com/csi";
        var c = "";
        var d;
        for (d in a) {
            c += "&" + d + "=" + a[d];
        }
        Dm(b + "?" + c.substring(1));
    }
    function Fm(a) {
        return t("ytcsi." + (a || "") + "data_") || Jm(a);
    }
    function Jm(a) {
        var b = {
            tick: {},
            info: {}
        };
        x("ytcsi." + (a || "") + "data_", b);
        return b;
    }
    function Lm(a, b, c) {
        De(a, b || "null");
        a = "a=" + a + (b ? "&" + b : "").replace(/\//g, "&");
        Dm("/gen_204?" + a, c);
    }
    function Mm(a, b, c, d) {
        a = {
            name: a,
            locale: c,
            feature: d
        };
        for (var e in b) {
            a[e] = b[e];
        }
        b = og("/sharing_services", a);
        Dm(b);
    }
    function Nm(a, b, c, d) {
        Mm(
            a,
            {
                v: b
            },
            c,
            d
        );
    }
    function Om(a, b) {
        this.e = a;
        this.Z = b;
        this.g = ad("img", n, a)[0];
        this.B = this.i = 0;
        this.onError = function () {};
        this.b = {};
        this.k = n;
        this.H = [];
    }
    y(Om, Mg);
    r = Om.prototype;
    r.T = function () {
        $e(this.H);
        this.H = [];
        this.b = {};
        this.g = n;
        Om.V.T.call(this);
    };
    r.Ja = function (a, b) {
        if (this.Hd(a)) {
            if (b) {
                b();
            }
        } else if (!(a in this.b) || this.b[a] != "requested") {
            if (a in this.b && this.b[a] == "error") {
                this.onError();
            } else {
                var c = new Image();
                this.H.push(
                    S(
                        c,
                        "load",
                        v(function () {
                            this.b[a] = "loaded";
                            if (b) {
                                b();
                            }
                        }, this)
                    )
                );
                this.H.push(
                    S(
                        c,
                        "error",
                        v(function () {
                            this.b[a] = "error";
                            this.onError();
                        }, this)
                    )
                );
                c.src = a;
            }
        }
    };
    r.Hd = function (a) {
        return a in this.b && this.b[a] == "loaded";
    };
    r.start = function () {
        if (this.k) {
            this.stop();
        }
        this.Ve();
    };
    r.Ve = function () {
        if (this.i == this.B) {
            this.i = 0;
        }
        this.Xe();
        this.i++;
        var a = 1000 / this.We();
        this.k = P(v(this.Ve, this), a);
    };
    r.stop = function () {
        if (this.k) {
            xe(this.k);
            this.k = n;
        }
    };
    r.We = function () {
        return 1;
    };
    function Pm(a, b) {
        Om.call(this, a, b);
        this.j = Qm(this.g.src.substring(0, this.g.src.lastIndexOf("/") + 1));
        this.N = this.g.src;
        this.B = Rm.length;
    }
    y(Pm, Om);
    function Qm(a) {
        var b = [];
        z(Rm, function (c) {
            b.push(a + c);
        });
        return b;
    }
    Pm.prototype.xe = function (a) {
        if (Hb(this.j, this.Hd, this)) {
            if (a) {
                a();
            }
        } else {
            z(
                this.j,
                v(function (b) {
                    this.Ja(
                        b,
                        v(function () {
                            if (Hb(this.j, this.Hd, this) && a) {
                                a();
                            }
                        }, this)
                    );
                }, this)
            );
        }
    };
    Pm.prototype.Xe = function () {
        this.g.src = this.j[this.i];
    };
    Pm.prototype.stop = function () {
        Pm.V.stop.call(this);
        this.g.src = this.N;
    };
    var Rm = ["1.jpg", "2.jpg", "3.jpg"];
    function Sm(a, b, c) {
        this.F = a;
        this.g = b.frame_width;
        this.j = b.frame_height;
        this.k = b.number_of_frames;
        this.b = b.max_frames_per_row;
        this.e = b.max_frames_per_column;
        this.B = c.replace("$N", b.image_name_pattern);
        this.i = b.url_signatures;
    }
    function Tm(a, b) {
        var c = a.i.length > 1 ? a.i[b] : a.i[0];
        var d = a.B;
        var d = d.replace("$L", a.F + "");
        var d = d.replace("$M", b + "");
        return (d = og(d, {
            sigh: c
        }));
    }
    function Um(a) {
        this.e = a.url_pattern;
        this.Ia = Vm(this, a.levels);
        this.b = {};
    }
    function Vm(a, b) {
        var c = [];
        z(
            b,
            function (a, b) {
                c.push(new Sm(b, a, this.e));
            },
            a
        );
        return c;
    }
    function Wm(a, b) {
        Om.call(this, a, b);
        this.Kb = n;
        this.j = 0;
        Pf(this.g);
    }
    y(Wm, Om);
    r = Wm.prototype;
    r.xe = function (a) {
        Xm(
            this,
            v(function () {
                this.N = Pf(this.e);
                var b;
                t: {
                    b = this.Kb;
                    var c = this.N.width;
                    var d = b.b[c];
                    if (!d) {
                        for (d = 0; d < b.Ia.length; d++) {
                            if (b.Ia[d].g >= c) {
                                b = b.b[c] = d;
                                break t;
                            }
                        }
                        d = b.Ia.length - 1;
                        b.b[c] = d;
                    }
                    b = d;
                }
                this.j = b;
                this.B = this.Kb.Ia[this.j].k;
                Ym(this, 0, a);
            }, this)
        );
    };
    function Ym(a, b, c) {
        var d = a.Kb.Ia[a.j];
        b = Tm(d, Math.floor(b / (d.b * d.e)));
        a.Ja(b, c);
    }
    function Xm(a, b) {
        X("/storyboard_info_ajax", {
            M: {
                action_get_storyboard_info: 1,
                v: a.Z
            },
            C: function (a, d) {
                this.Kb = new Um(d.storyboard);
                if (b) {
                    b();
                }
            },
            onError: a.onError,
            S: a
        });
    }
    r.start = function () {
        U.hide(this.g);
        Wm.V.start.call(this);
    };
    r.Xe = function () {
        var a;
        var b;
        var c;
        var d;
        var e = this.Kb.Ia[this.j];
        a = e.b * e.e;
        d = Math.floor(this.i / (e.b * e.e)) * a;
        e = Math.min(d + a - 1, e.k - 1);
        d = [d, e];
        e = this.i + Zm[this.j];
        if (e > d[1] && e < this.B) {
            Ym(this, d[1] + 1);
        }
        d = this.Kb.Ia[this.j];
        a = this.i;
        e = this.N;
        c = a % (d.b * d.e);
        b = c % d.b;
        c = Math.floor(c / d.b);
        var f = e.width / d.g;
        var k = (d.j - d.g / (e.width / e.height)) / 2;
        a = Tm(d, Math.floor(a / (d.b * d.e)));
        b = Math.floor(b * d.g * f);
        c = Math.floor((c * d.j + k) * f);
        d = e.width * d.b + "px auto";
        e = "url(" + a + ")";
        a = -b + "px " + -c + "px";
        if (this.e.style.backgroundImage != e) {
            U.setProperty(this.e, "backgroundImage", e);
        }
        if (this.e.style.backgroundSize != d) {
            U.setProperty(this.e, "backgroundSize", d);
        }
        U.setProperty(this.e, "backgroundPosition", a);
    };
    r.stop = function () {
        Wm.V.stop.call(this);
        U.show(this.g);
        U.setProperty(this.e, "backgroundImage", "");
        U.setProperty(this.e, "backgroundPosition", "");
        U.setProperty(this.e, "backgroundSize", "");
    };
    r.We = function () {
        return $m[this.j];
    };
    var $m = [5, 5, 5, 3];
    var Zm = [10, 10, 10, 5];
    function an(a, b, c) {
        this.k = a;
        this.fa = b;
        this.j = this.g = this.B = p;
        this.i = function () {};
        this.e = n;
        if (c) {
            this.e = new Wm(this.k, this.fa);
            this.e.onError = v(this.Mg, this);
        } else {
            this.e = new Pm(this.k, this.fa);
        }
    }
    y(an, Mg);
    r = an.prototype;
    r.T = function () {
        this.tc();
        an.V.T.call(this);
    };
    r.Mg = function () {
        this.tc();
        this.e = new Pm(this.k, this.fa);
        this.load(v(this.start, this));
    };
    r.load = function (a) {
        if (a) {
            this.i = a;
        }
        if (this.b) {
            this.i();
        } else {
            this.e.xe(v(this.Gg, this));
        }
    };
    r.Gg = function () {
        this.b = l;
        this.i();
    };
    r.tc = function () {
        if (this.g) {
            this.stop();
        }
        Og(this.e);
        this.e = n;
        this.i = function () {};
        this.B = p;
    };
    r.start = function () {
        if (this.b && !this.g) {
            if (this.j) {
                this.j = p;
            } else {
                this.g = l;
                this.e.start();
            }
        }
    };
    r.stop = function () {
        if (this.g) {
            this.e.stop();
            this.g = p;
        } else if (!this.B) {
            this.j = l;
        }
    };
    var bn = {};
    var cn = "ontouchstart" in document;
    function dn(a, b, c) {
        if (!(b in bn)) {
            bn[b] = new Pg();
        }
        bn[b].ga(a, c);
    }
    function en(a, b) {
        if ("click" in bn) {
            var c = bn.click;
            c.Sa(a, b);
            if (c.Gb() <= 0) {
                c.dispose();
                delete bn.click;
            }
        }
    }
    function fn(a, b, c) {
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
        return Fd(
            c,
            function (a) {
                return D(a, b);
            },
            l,
            d
        );
    }
    function gn(a) {
        var b = (a.type == "mouseover" && "mouseenter" in bn) || (a.type == "mouseout" && "mouseleave" in bn);
        var c = a.type in bn || b;
        if (a.target.tagName != "HTML" && c) {
            if (b) {
                var b = a.type == "mouseover" ? "mouseenter" : "mouseleave";
                var c = bn[b];
                var d;
                for (d in c.xa) {
                    var e = fn(b, d, a.target);
                    if (
                        e &&
                        !Fd(
                            a.relatedTarget,
                            function (a) {
                                return a == e;
                            },
                            l
                        )
                    ) {
                        c.L(d, e, b, a);
                    }
                }
            }
            if ((b = bn[a.type])) {
                for (d in b.xa) {
                    if ((e = fn(a.type, d, a.target))) {
                        b.L(d, e, a.type, a);
                    }
                }
            }
        }
    }
    S(document, "blur", gn, l);
    S(document, "change", gn, l);
    S(document, "click", gn);
    S(document, "focus", gn, l);
    S(document, "mouseover", gn);
    S(document, "mouseout", gn);
    S(document, "mousedown", gn);
    S(document, "keydown", gn);
    S(document, "keyup", gn);
    S(document, "keypress", gn);
    S(document, "cut", gn);
    S(document, "paste", gn);
    if (cn) {
        S(document, "touchstart", gn);
        S(document, "touchend", gn);
        S(document, "touchcancel", gn);
    }
    var hn = (window.yt && window.yt.uix && window.yt.uix.widgets_) || {};
    x("yt.uix.widgets_", hn);
    function jn(a) {
        a = a.getInstance();
        var b = Y(a);
        if (!(b in hn) && a.Yd()) {
            a.register();
            hn[b] = a;
        }
    }
    function kn() {
        this.b = {};
    }
    r = kn.prototype;
    r.Qd = !!eval("/*@cc_on!@*/false");
    r.Yd = function () {
        return l;
    };
    function Z(a, b, c, d) {
        d = Y(a, d);
        var e = v(c, a);
        dn(d, b, e);
        a.b[c] = e;
    }
    r.Fa = function (a, b, c) {
        var d = this.o(a, b);
        if (d && (d = t(d))) {
            var e = Ub(arguments, 2);
            Tb(e, 0, 0, a);
            d.apply(n, e);
        }
    };
    r.o = function (a, b) {
        return R(a, b);
    };
    r.aa = function (a) {
        return J(a, Y(this));
    };
    function Y(a, b) {
        return "yt-uix" + (a.Y ? "-" + a.Y : "") + (b ? "-" + b : "");
    }
    function ln() {
        this.b = {};
        this.e = {};
    }
    y(ln, kn);
    ca(ln);
    ln.prototype.Y = "animated-thumb";
    ln.prototype.register = function () {
        Z(this, "mouseenter", this.g);
        Z(this, "mouseleave", this.i);
    };
    ln.prototype.g = function (a) {
        Q(a, "hover", "true");
        var b = parseInt(this.o(a, "animation-delay"), 10) || 500;
        P(
            v(function () {
                if (this.o(a, "hover") == "true") {
                    Q(a, "animation-start", +new Date() + "");
                    mn(this, a);
                }
            }, this),
            b
        );
    };
    ln.prototype.i = function (a) {
        Fe(a, "hover");
        var b = parseInt(this.o(a, "animation-start"), 10);
        if (!isNaN(b)) {
            b = {
                duration: new Date() - b,
                v: this.o(a, "video-id")
            };
            b = ng(b);
            Lm("animated-thumb-hover", b, h);
            Fe(a, "animation-start");
            if ((a = this.e[ka(a)])) {
                a.stop();
            }
        }
    };
    function mn(a, b) {
        var c = nn(a, b);
        if (c) {
            if (c.B) {
                c.start();
            } else {
                c.load(function () {
                    c.start();
                });
            }
        }
    }
    function nn(a, b) {
        var c = a.e[ka(b)];
        if (!c) {
            var d = a.o(b, "video-id");
            if (d) {
                c = D(b, Y(a, "storyboard"));
                c = new an(b, d, c);
                a.e[ka(b)] = c;
            }
        }
        return c;
    }
    function on(a, b, c, d, e, f, k) {
        var m;
        var q;
        if ((m = c.offsetParent)) {
            var B = m.tagName == "HTML" || m.tagName == "BODY";
            if (!B || Cf(m, "position") != "static") {
                q = Gf(m);
                if (!B) {
                    B =
                        (B = Hf(m)) && Cc
                            ? -m.scrollLeft
                            : B && (!E || !Qc("8")) && Cf(m, "overflowX") != "visible"
                              ? m.scrollWidth - m.clientWidth - m.scrollLeft
                              : m.scrollLeft;
                    q = fc(q, new ec(B, m.scrollTop));
                }
            }
        }
        m = q || new ec();
        q = Rf(a);
        if ((B = Ff(a))) {
            var I = new yf(B.left, B.top, B.right - B.left, B.bottom - B.top);
            var B = Math.max(q.left, I.left);
            var M = Math.min(q.left + q.width, I.left + I.width);
            if (B <= M) {
                var O = Math.max(q.top, I.top);
                var I = Math.min(q.top + q.height, I.top + I.height);
                if (O <= I) {
                    q.left = B;
                    q.top = O;
                    q.width = M - B;
                    q.height = I - O;
                }
            }
        }
        B = Yc(a);
        O = Yc(c);
        if (B.b != O.b) {
            var M = B.b.body;
            var O = O.b.parentWindow || O.b.defaultView;
            var I = new ec(0, 0);
            var $ = $c(M) ? $c(M).parentWindow || $c(M).defaultView : window;
            var Sa = M;
            do {
                var eb = $ == O ? Gf(Sa) : Lf(Sa);
                I.x += eb.x;
                I.y += eb.y;
            } while ($ && $ != O && (Sa = $.frameElement) && ($ = $.parent));
            M = fc(I, Gf(M));
            if (E && !Gd(B)) {
                M = fc(M, Hd(B));
            }
            q.left += M.x;
            q.top += M.y;
        }
        a = (b & 4 && Hf(a) ? b ^ 2 : b) & -5;
        b = new ec(a & 2 ? q.left + q.width : q.left, a & 1 ? q.top + q.height : q.top);
        b = fc(b, m);
        if (e) {
            b.x += (a & 2 ? -1 : 1) * e.x;
            b.y += (a & 1 ? -1 : 1) * e.y;
        }
        var Ka;
        if (k && (Ka = Ff(c))) {
            Ka.top -= m.y;
            Ka.right -= m.x;
            Ka.bottom -= m.y;
            Ka.left -= m.x;
        }
        return pn(b, c, d, f, Ka, k, h);
    }
    function pn(a, b, c, d, e, f, k) {
        a = a.Q();
        var m = 0;
        var q = (c & 4 && Hf(b) ? c ^ 2 : c) & -5;
        c = Pf(b);
        k = k ? k.Q() : c.Q();
        if (d || q != 0) {
            if (q & 2) {
                a.x -= k.width + (d ? d.right : 0);
            } else if (d) {
                a.x += d.left;
            }
            if (q & 1) {
                a.y -= k.height + (d ? d.bottom : 0);
            } else if (d) {
                a.y += d.top;
            }
        }
        if (f) {
            if (e) {
                m = a;
                d = 0;
                if ((f & 65) == 65 && (m.x < e.left || m.x >= e.right)) {
                    f &= -2;
                }
                if ((f & 132) == 132 && (m.y < e.top || m.y >= e.bottom)) {
                    f &= -5;
                }
                if (m.x < e.left && f & 1) {
                    m.x = e.left;
                    d |= 1;
                }
                if (m.x < e.left && m.x + k.width > e.right && f & 16) {
                    k.width = Math.max(k.width - (m.x + k.width - e.right), 0);
                    d |= 4;
                }
                if (m.x + k.width > e.right && f & 1) {
                    m.x = Math.max(e.right - k.width, e.left);
                    d |= 1;
                }
                if (f & 2) {
                    d |= (m.x < e.left ? 16 : 0) | (m.x + k.width > e.right ? 32 : 0);
                }
                if (m.y < e.top && f & 4) {
                    m.y = e.top;
                    d |= 2;
                }
                if (m.y <= e.top && m.y + k.height < e.bottom && f & 32) {
                    k.height = Math.max(k.height - (e.top - m.y), 0);
                    m.y = e.top;
                    d |= 8;
                }
                if (m.y >= e.top && m.y + k.height > e.bottom && f & 32) {
                    k.height = Math.max(k.height - (m.y + k.height - e.bottom), 0);
                    d |= 8;
                }
                if (m.y + k.height > e.bottom && f & 4) {
                    m.y = Math.max(e.bottom - k.height, e.top);
                    d |= 2;
                }
                if (f & 8) {
                    d |= (m.y < e.top ? 64 : 0) | (m.y + k.height > e.bottom ? 128 : 0);
                }
                m = d;
            } else {
                m = 256;
            }
            if (m & 496) {
                return m;
            }
        }
        f = a;
        e = Cc && (vc || Gc) && Qc("1.9");
        if (f instanceof ec) {
            a = f.x;
            f = f.y;
        } else {
            a = f;
            f = h;
        }
        b.style.left = Nf(a, e);
        b.style.top = Nf(f, e);
        if (c != k && !(!c || !k ? 0 : c.width == k.width && c.height == k.height)) {
            a = Gd(Yc($c(b)));
            if (E && (!a || !Qc("8"))) {
                c = b.style;
                if (a) {
                    if (E) {
                        a = Tf(b, "paddingLeft");
                        e = Tf(b, "paddingRight");
                        f = Tf(b, "paddingTop");
                        d = Tf(b, "paddingBottom");
                        a = new xf(f, e, d, a);
                    } else {
                        a = Bf(b, "paddingLeft");
                        e = Bf(b, "paddingRight");
                        f = Bf(b, "paddingTop");
                        d = Bf(b, "paddingBottom");
                        a = new xf(parseFloat(f), parseFloat(e), parseFloat(d), parseFloat(a));
                    }
                    b = Jf(b);
                    c.pixelWidth = k.width - b.left - a.left - a.right - b.right;
                    c.pixelHeight = k.height - b.top - a.top - a.bottom - b.bottom;
                } else {
                    c.pixelWidth = k.width;
                    c.pixelHeight = k.height;
                }
            } else {
                b = b.style;
                if (Cc) {
                    b.MozBoxSizing = "border-box";
                } else if (Dc) {
                    b.WebkitBoxSizing = "border-box";
                } else {
                    b.boxSizing = "border-box";
                }
                b.width = Math.max(k.width, 0) + "px";
                b.height = Math.max(k.height, 0) + "px";
            }
        }
        return m;
    }
    function qn() {
        this.b = {};
    }
    y(qn, kn);
    ca(qn);
    r = qn.prototype;
    r.Y = "button";
    r.register = function () {
        Z(this, "click", this.hj);
        Z(this, "keydown", this.gj);
        Z(this, "keypress", this.ij);
    };
    r.hj = function (a) {
        if (a && !a.disabled) {
            this.toggle(a);
            if (rn(this, a)) {
                var b = rn(this, a);
                var c = sn(this, b);
                if (c && c != a) {
                    tn(this, c);
                    P(v(this.zf, this, a), 1);
                } else if (U.ra(b)) {
                    tn(this, a);
                } else {
                    this.zf(a);
                }
                a.focus();
            }
            this.Fa(a, "button-action");
        }
    };
    r.gj = function (a, b, c) {
        if (!c.altKey && !c.ctrlKey && !c.shiftKey && (b = rn(this, a))) {
            var d = function (a) {
                var b = "";
                if (a.tagName) {
                    b = a.tagName.toLowerCase();
                }
                return b == "ul" || b == "table";
            };
            if ((d = d(b) ? b : yd(b, d))) {
                var d = d.tagName.toLowerCase();
                var e;
                if (d == "ul") {
                    e = this.sj;
                } else if (d == "table") {
                    e = this.rj;
                }
                if (e) {
                    un(this, a, b, c, v(e, this));
                }
            }
        }
    };
    function un(a, b, c, d, e) {
        var f = U.ra(c);
        var k = d.keyCode == 9;
        if (k || d.keyCode == 32 || d.keyCode == 13) {
            if ((d = vn(a, c))) {
                b = sd(d);
                if (b.tagName.toLowerCase() == "a") {
                    window.location = b.href;
                } else {
                    ff(b);
                }
            } else if (k) {
                tn(a, b);
            }
        } else if (f) {
            if (d.keyCode == 27) {
                vn(a, c);
                tn(a, b);
            } else {
                e(b, c, d);
            }
        } else {
            a = D(b, Y(a, "reverse")) ? 38 : 40;
            if (d.keyCode == a) {
                ff(b);
                d.preventDefault();
            }
        }
    }
    r.ij = function (a, b, c) {
        if (!c.altKey && !c.ctrlKey && !c.shiftKey) {
            a = rn(this, a);
            if (U.ra(a)) {
                c.preventDefault();
            }
        }
    };
    function vn(a, b) {
        var c = Y(a, "menu-item-highlight");
        var d = H(c, b);
        if (d) {
            C(d, c);
        }
        return d;
    }
    function wn(a, b, c) {
        A(c, Y(a, "menu-item-highlight"));
        b.setAttribute("aria-activedescendant", c.getAttribute("id"));
    }
    r.rj = function (a, b, c) {
        var d = vn(this, b);
        b = Oe("table", n, b);
        var e = Oe("tr", n, b);
        var e = ad("td", n, e).length;
        b = ad("td", n, b);
        d = xn(d, b, e, c);
        if (d != -1) {
            wn(this, a, b[d]);
            c.preventDefault();
        }
    };
    r.sj = function (a, b, c) {
        if (c.keyCode == 40 || c.keyCode == 38) {
            var d = vn(this, b);
            b = ad("li", n, b);
            d = xn(d, b, 1, c);
            wn(this, a, b[d]);
            c.preventDefault();
        }
    };
    function xn(a, b, c, d) {
        var e = b.length;
        a = Db(b, a);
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
    function yn(a, b) {
        var c = b.iframeMask;
        if (!c) {
            c = document.createElement("iframe");
            c.src = 'javascript:""';
            c.className = Y(a, "menu-mask");
            b.iframeMask = c;
        }
        return c;
    }
    function zn(a, b) {
        if (a.o(b, "button-menu-root-container")) {
            var c = a.o(b, "button-menu-root-container");
            return J(b, c);
        }
        // backtube: in full screen, only what is inside the full screen element shows
        var d = Te();
        return d && wd(d, b) ? d : document.body;
    }
    r.zf = function (a) {
        if (a) {
            var b = rn(this, a);
            if (b) {
                a.setAttribute("aria-pressed", "true");
                a.setAttribute("aria-expanded", "true");
                b.originalParentNode = b.parentNode;
                b.activeButtonNode = a;
                b.parentNode.removeChild(b);
                var c;
                c = this.o(a, "button-has-sibling-menu") ? a.parentNode : zn(this, a);
                c.appendChild(b);
                b.style.minWidth = a.offsetWidth - 2 + "px";
                var d = yn(this, a);
                if (d) {
                    c.appendChild(d);
                }
                c = J(a, Y(this, "group"));
                d = !!this.o(a, "button-menu-ignore-group");
                c = c && !d ? c : a;
                var d = 5;
                var e = 4;
                var f = Rf(a);
                if (D(a, Y(this, "reverse"))) {
                    d = 4;
                    e = 5;
                    f = f.top + "px";
                    try {
                        b.style.maxHeight = f;
                    } catch (k) {}
                }
                if (D(a, "flip")) {
                    if (D(a, Y(this, "reverse"))) {
                        d = 6;
                        e = 7;
                    } else {
                        d = 7;
                        e = 6;
                    }
                }
                var m;
                if (this.o(a, "button-has-sibling-menu")) {
                    m = Ef(c);
                } else if (this.o(a, "button-menu-root-container")) {
                    m = zn(this, a);
                }
                if (E && !Qc("8")) {
                    m = n;
                }
                var q;
                if (m) {
                    q = Rf(m);
                    q = new xf(-q.top, q.left, q.top, -q.left);
                }
                m = new ec(0, 1);
                if (D(a, Y(this, "center-menu"))) {
                    m.x -= Math.round((Pf(b).width - Pf(a).width) / 2);
                }
                if ((f = yn(this, a))) {
                    var B = Pf(b);
                    f.style.width = B.width + "px";
                    f.style.height = B.height + "px";
                    on(c, d, f, e, m, q, 65);
                }
                on(c, d, b, e, m, q, 65);
                U.show(b);
                this.Fa(a, "button-menu-action", l);
                A(a, Y(this, "active"));
                q = v(this.zi, this, a);
                b = S(document, "click", q);
                q = S(document, "contextmenu", q);
                Q(a, "button-listener", b);
                Q(a, "button-context-menu-listener", q);
            }
        }
    };
    function tn(a, b) {
        if (b) {
            var c = rn(a, b);
            if (c) {
                b.setAttribute("aria-pressed", "false");
                b.setAttribute("aria-expanded", "false");
                b.removeAttribute("aria-activedescendant");
                U.hide(c);
                a.Fa(b, "button-menu-action", p);
                var d = yn(a, b);
                P(function () {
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
            var e = J(b, Y(a, "group"));
            C(b, Y(a, "active"));
            if (e) {
                C(e, Y(a, "group-active"));
            }
            if ((e = a.o(b, "button-listener"))) {
                $e(e);
                Fe(b, "button-listener");
            }
            if ((e = a.o(b, "button-context-menu-listener"))) {
                $e(e);
                Fe(b, "button-context-menu-listener");
            }
        }
    }
    function sn(a, b) {
        return J(b.activeButtonNode || b.parentNode, Y(a));
    }
    r.zi = function (a, b) {
        var c = df(b);
        var d = J(c, Y(this));
        if (d) {
            var d = rn(this, d);
            var e = rn(this, a);
            if (d == e) {
                return;
            }
        }
        if (!J(c, Y(this, "menu")) || D(c, Y(this, "menu-item")) || D(c, Y(this, "menu-close"))) {
            tn(this, a);
            if ((d = J(c, Y(this, "menu"))) && this.o(a, "button-menu-indicate-selected")) {
                if ((e = H(Y(this, "content"), a))) {
                    xd(e, Cd(c));
                }
                e = Y(this, "menu-item-selected");
                if ((d = H(e, d))) {
                    C(d, e);
                }
                A(c.parentNode, e);
            }
        }
    };
    function rn(a, b) {
        if (!b.widgetMenu) {
            var c = a.o(b, "button-menu-id");
            var c = c && F(c);
            var d = Y(a, "menu");
            if (c) {
                A(c, d);
                A(c, Y(a, "menu-external"));
            } else {
                c = H(d, b);
            }
            b.widgetMenu = c;
        }
        return b.widgetMenu;
    }
    r.toggle = function (a) {
        if (this.o(a, "button-toggle")) {
            var b = J(a, Y(this, "group"));
            if (b && this.o(b, "button-toggle-group")) {
                var c = this.o(b, "button-toggle-group");
                var b = G(Y(this), b);
                var d = Y(this, "toggled");
                var e = D(a, d);
                z(b, function (b) {
                    if (b != a || (c == "optional" && e)) {
                        C(b, d);
                    } else {
                        A(a, d);
                    }
                });
            } else {
                dc(a, Y(this, "toggled"));
            }
        }
    };
    function An() {
        this.b = {};
    }
    y(An, kn);
    ca(An);
    An.prototype.Y = "char-counter";
    An.prototype.register = function () {
        Z(this, "keydown", this.e, "input");
        Z(this, "paste", this.e, "input");
        Z(this, "cut", this.e, "input");
    };
    An.prototype.e = function (a) {
        var b = this.aa(a);
        if (b) {
            var c = this.o(b, "count-char-by-size") == "true";
            var d = parseInt(this.o(b, "char-limit"), 10);
            if (!isNaN(d) && !(d <= 0)) {
                P(
                    v(function () {
                        var e = parseInt(a.getAttribute("maxlength"), 10);
                        if (!isNaN(e)) {
                            var f = Bn(a, c);
                            if (c) {
                                if (f > e) {
                                    var k = a.value;
                                    var m = k.length;
                                    var q = 0;
                                    var e = f - e;
                                    var f = "";
                                    var B = 0;
                                    do {
                                        f += k[m - q];
                                        B = unescape(encodeURIComponent(f)).length;
                                        q++;
                                    } while (B < e);
                                    a.value = a.value.substring(0, m - q);
                                }
                            } else if (f > e) {
                                a.value = a.value.substring(0, e);
                            }
                        }
                        k = parseInt(this.o(b, "warn-at-chars-remaining"), 10);
                        if (isNaN(k)) {
                            k = 0;
                        }
                        m = d - Bn(a, c);
                        cc(b, Y(this, "maxed-out"), m < k);
                        H(Y(this, "remaining"), b).innerHTML = m;
                    }, this),
                    0
                );
            }
        }
    };
    function Bn(a, b) {
        var c = a.value;
        if (b) {
            return unescape(encodeURIComponent(c)).length;
        } else {
            return c.length;
        }
    }
    function Cn() {
        this.b = {};
    }
    y(Cn, kn);
    r = Cn.prototype;
    r.Yd = function () {
        if (this.Qd && Oc.indexOf("6") == 0) {
            return p;
        } else {
            return l;
        }
    };
    r.aa = function (a) {
        var b = kn.prototype.aa.call(this, a);
        if (!b) {
            return a;
        } else {
            return b;
        }
    };
    r.o = function (a, b) {
        var c = Cn.V.o.call(this, a, b);
        if (c) {
            return c;
        }
        if ((c = Cn.V.o.call(this, a, "card-config"))) {
            if ((c = t(c)) && c[b]) {
                return c[b];
            }
        }
        return n;
    };
    r.show = function (a) {
        var b = this.aa(a);
        if (b) {
            A(b, Y(this, "active"));
            var c = Dn(this, a, b);
            if (c) {
                c.cardTargetNode = a;
                c.cardRootNode = b;
                En(this, a, c);
                var d = Y(this, "card-visible");
                var e = this.o(a, "card-delegate-show") && this.o(b, "card-action");
                this.Fa(b, "card-action", a);
                this.g = a;
                U.hide(c);
                P(function () {
                    if (!e) {
                        U.show(c);
                    }
                    A(c, d);
                }, 10);
            }
        }
    };
    function Dn(a, b, c) {
        var d = c || b;
        var e = Y(a, "card");
        var f = e + Ie(d);
        c = F(f);
        var k = Fn(a, d);
        if (c) {
            return c;
        }
        c = document.createElement("div");
        c.id = f;
        c.className = e;
        if ((d = a.o(d, "card-class"))) {
            A(c, d);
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
        qd(k);
        f.appendChild(k);
        d.appendChild(a);
        d.appendChild(f);
        c.appendChild(e);
        c.appendChild(d);
        document.body.appendChild(c);
        return c;
    }
    function En(a, b, c) {
        var d = a.o(b, "orientation") || "horizontal";
        var e = a.o(b, "position");
        var f = !!a.o(b, "force-position");
        var d = d == "horizontal";
        var k = e == "bottomright" || e == "bottomleft";
        var m = e == "topright" || e == "bottomright";
        var q;
        var B;
        if (m && k) {
            B = 7;
            q = 4;
        } else if (m && !k) {
            B = 6;
            q = 5;
        } else if (!m && k) {
            B = 5;
            q = 6;
        } else {
            B = 4;
            q = 7;
        }
        var I = Hf(document.body);
        var e = Hf(b);
        if (I != e) {
            B ^= 2;
        }
        var M;
        if (d) {
            e = b.offsetHeight / 2 - 12;
            M = new ec(-12, b.offsetHeight + 6);
        } else {
            e = b.offsetWidth / 2 - 6;
            M = new ec(b.offsetWidth + 6, -12);
        }
        var O = Pf(c);
        var e = Math.min(e, (d ? O.height : O.width) - 24 - 6);
        if (e < 6) {
            e = 6;
            if (d) {
                M.y += 12 - b.offsetHeight / 2;
            } else {
                M.x += 12 - b.offsetWidth / 2;
            }
        }
        var $ = n;
        if (!f) {
            $ = 10;
        }
        O = Y(a, "card-flip");
        a = Y(a, "card-reverse");
        cc(c, O, m);
        cc(c, a, k);
        $ = on(b, B, c, q, M, n, $);
        if (!f && $) {
            if ($ & 48) {
                m = !m;
                B ^= 2;
                q ^= 2;
            }
            if ($ & 192) {
                k = !k;
                B ^= 1;
                q ^= 1;
            }
            cc(c, O, m);
            cc(c, a, k);
            on(b, B, c, q, M);
        }
        b = H("yt-uix-card-body-arrow", c);
        f = H("yt-uix-card-border-arrow", c);
        d = d ? (k ? "top" : "bottom") : (!I && m) || (I && !m) ? "left" : "right";
        b.setAttribute("style", "");
        f.setAttribute("style", "");
        b.style[d] = e + "px";
        f.style[d] = e + "px";
        k = H("yt-uix-card-arrow", c);
        b = H("yt-uix-card-arrow-background", c);
        if (k && b) {
            c = d == "right" ? Pf(c).width - e - 13 : e + 11;
            e = c / Math.sqrt(2);
            zf(k, "left", c + "px");
            zf(k, "margin-left", "1px");
            zf(b, "margin-left", -e + "px");
            zf(b, "margin-top", e + "px");
        }
    }
    r.hide = function (a) {
        var b = this.aa(a);
        if (b && (a = Dn(this, a, b))) {
            C(b, Y(this, "active"));
            C(a, Y(this, "card-visible"));
            U.hide(a);
            this.g = n;
            a.cardTargetNode = n;
            a.cardRootNode = n;
        }
    };
    function Gn(a) {
        if (a.g) {
            a.hide(a.g);
        }
    }
    function Fn(a, b) {
        var c = b.cardContentNode;
        if (!c) {
            var d = Y(a, "content");
            var e = Y(a, "card-content");
            if (!(c = H(d, b))) {
                c = document.createElement("div");
            }
            bc(c, d, e);
            b.cardContentNode = c;
        }
        return c;
    }
    function Hn() {
        this.b = {};
        this.e = {};
    }
    y(Hn, Cn);
    ca(Hn);
    r = Hn.prototype;
    r.Y = "clickcard";
    r.register = function () {
        Z(this, "click", this.oj, "target");
        Z(this, "click", this.nj, "close");
    };
    r.oj = function (a) {
        var b = this.o(a, "card-target");
        a = b ? F(b) : a;
        b = this.aa(a);
        if (D(b, Y(this, "active"))) {
            this.hide(a);
            C(b, Y(this, "active"));
        } else {
            this.show(a);
            A(b, Y(this, "active"));
        }
    };
    r.show = function (a) {
        Hn.V.show.call(this, a);
        var b = this.aa(a);
        if (!R(b, "click-outside-persists")) {
            b = ka(a);
            if (!this.e[b]) {
                a = S(document, "click", v(this.Hh, this, a));
                this.e[b] = a;
            }
        }
    };
    r.hide = function (a) {
        Hn.V.hide.call(this, a);
        a = ka(a);
        var b = this.e[a];
        if (b) {
            $e(b);
            this.e[a] = n;
        }
    };
    r.Hh = function (a, b) {
        if (!J(b.target, "yt-uix" + (this.Y ? "-" + this.Y : "") + "-card")) {
            this.hide(a);
        }
    };
    r.nj = function (a) {
        if ((a = J(a, Y(this, "card")))) {
            this.hide(a.cardTargetNode);
        }
    };
    function In() {
        this.b = {};
    }
    y(In, kn);
    ca(In);
    In.prototype.Y = "close";
    In.prototype.register = function () {
        Z(this, "click", this.e);
    };
    In.prototype.e = function (a) {
        var b;
        var c = this.o(a, "close-parent-class");
        var d = this.o(a, "close-parent-id");
        if (d) {
            b = F(d);
        } else if (c) {
            b = J(a, c);
        }
        if (b && (U.hide(b), (c = this.o(a, "close-focus-target-id")))) {
            if ((c = F(c))) {
                d = qn.getInstance();
                if (D(c, Y(d, "toggled"))) {
                    d.toggle(c);
                }
                c.focus();
            }
        }
        this.Fa(a, "close-callback", b);
    };
    function Jn(a) {
        var b;
        var c = window.location.href;
        var d = p;
        var e;
        var f;
        var k;
        var m = p;
        k = F("page");
        var q = D(k, "watch");
        a = a || n;
        if (!a && !q) {
            return n;
        }
        if (a) {
            f = J(a, "context-data-container");
        }
        if (f) {
            d = R(f, "context-open") == "true";
        } else {
            if (q) {
                f = F("watch-context-item-list");
            }
            if (!f) {
                return n;
            }
        }
        var B = G("context-data-item", f);
        if (!B || !B.length) {
            return n;
        }
        if (q) {
            m = l;
            q = F("watch-context-container");
            k = R(q, "context-type");
            if ((q = H("context-back-link", q))) {
                c = q.href;
            }
        } else {
            k = D(k, "search")
                ? "search"
                : D(k, "channel")
                  ? "channel"
                  : D(k, "home")
                    ? "home"
                    : D(k, "feed")
                      ? "feed"
                      : "default";
        }
        f = R(f, "context-subsource");
        if ((q = F("context-source-container"))) {
            e = R(q, "context-source");
            b = R(q, "context-image");
        }
        a = Kn(B, a);
        a.image = b;
        a.link = c;
        a.open = d;
        a.source = e;
        a.subsource = f;
        a.type = k;
        a.propagated = m;
        return a;
    }
    function Kn(a, b) {
        var c = [];
        var d = 0;
        z(a, function (a, e) {
            var m;
            switch (R(a, "context-item-type")) {
                case "playlist":
                    m = Ln(a);
                    break;
                case "video":
                    m = Mn(a);
            }
            if (m) {
                c.push(m);
                if (b && wd(a, b)) {
                    d = e;
                }
            }
        });
        var e = {};
        e.clickindex = d;
        e.items = c;
        return e;
    }
    function Ln(a) {
        var b = {
            type: "playlist"
        };
        hc(Nn, function (c, d) {
            b[c] = R(a, d);
        });
        return b;
    }
    function Mn(a) {
        var b = {
            type: "video"
        };
        hc(On, function (c, d) {
            b[c] = R(a, d);
        });
        return b;
    }
    var Nn = {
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
    var On = {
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
    function Pn() {
        this.b = {};
    }
    y(Pn, kn);
    ca(Pn);
    Pn.prototype.Y = "contextlink";
    Pn.prototype.register = function () {
        Z(this, "click", this.e);
    };
    Pn.prototype.e = function (a) {
        var b = a.href;
        if (b) {
            var c = $f(b);
            if (c == window.location.host || (!c && b.lastIndexOf("/", 0) == 0)) {
                c = bg(b);
                if ((c = cg(c))) {
                    c = jg(b, "v");
                    if (!c) {
                        var d = (jg(b, "video_ids") || "").split(",");
                        if (d && d.length > 1) {
                            b = parseInt(jg(b, "index"), 10);
                            c = b > 0 ? d[b] : d[0];
                        }
                        if (!c) {
                            return;
                        }
                    }
                    if ((a = Jn(a))) {
                        Fi("context-" + c, a, 600);
                    }
                }
            }
        }
    };
    function Qn() {
        this.b = {};
    }
    y(Qn, kn);
    ca(Qn);
    r = Qn.prototype;
    r.Y = "expander";
    r.register = function () {
        Z(this, "click", this.xj, "head");
        Z(this, "keypress", this.yj, "head");
    };
    r.xj = function (a) {
        Rn(this, a);
    };
    r.yj = function (a, b, c) {
        if (c && c.keyCode == 13) {
            Rn(this, a);
        }
    };
    function Rn(a, b) {
        var c = a.aa(b);
        if (c) {
            dc(c, Y(a, "collapsed"));
            a.Fa(c, "expander-action");
        }
    }
    function Sn(a, b) {
        var c = a.aa(b);
        if (c) {
            A(c, Y(a, "collapsed"));
            a.Fa(c, "expander-action");
        }
    }
    r.getBodyElement = function (a) {
        return H(Y(this, "body"), a);
    };
    function Tn() {
        this.b = {};
    }
    y(Tn, kn);
    ca(Tn);
    r = Tn.prototype;
    r.Y = "form-input";
    r.register = function () {
        if (E && !Qc(9)) {
            Z(this, "click", this.$b, "checkbox");
            Z(this, "keypressed", this.$b, "checkbox");
            Z(this, "click", this.yf, "radio");
            Z(this, "keypressed", this.yf, "radio");
        }
        if (E && !Qc(10)) {
            Z(this, "click", this.Li, "placeholder");
        }
        Z(this, "change", this.$b, "checkbox");
        Z(this, "blur", this.Ji, "select-element");
        Z(this, "change", this.ib, "select-element");
        Z(this, "keyup", this.ib, "select-element");
        Z(this, "focus", this.Ki, "select-element");
        Z(this, "keyup", this.Td, "text");
        Z(this, "keyup", this.Td, "textarea");
        Z(this, "keyup", this.Td, "bidi");
        Z(this, "click", this.Mi, "reset");
    };
    r.$b = function (a) {
        var b = J(a, Y(this, "checkbox-container"));
        if (a.checked && D(b, "partial")) {
            a.checked = p;
            a.b = p;
            C(b, "partial");
        }
        cc(b, "checked", a.checked);
    };
    r.Hj = function (a) {
        var b = J(a, Y(this, "radio-container"));
        if (b) {
            cc(b, "checked", a.checked);
        }
    };
    r.yf = function () {
        Un();
    };
    r.Td = function (a) {
        var b = a.value;
        var c = "";
        if (ae(b)) {
            c = "rtl";
        } else if (Zd.test(b)) {
            c = "ltr";
        }
        a.dir = c;
        if (E && !Qc(10) && (b = J(a, Y(this, "container")))) {
            cc(b, Y(this, "non-empty"), !!a.value);
        }
    };
    r.Li = function (a) {
        a = J(a, Y(this, "container"));
        if ((a = H(Y(this, "text"), a) || H(Y(this, "textarea"), a))) {
            a.focus();
        }
    };
    r.Ki = function (a) {
        var b = J(a, Y(this, "select"));
        A(b, "focused");
        this.ib(a);
    };
    r.Ji = function (a) {
        var b = J(a, Y(this, "select"));
        C(b, "focused");
        this.ib(a);
    };
    r.ib = function (a) {
        var b = J(a, Y(this, "select"));
        var b = H(Y(this, "select-value"), b);
        var c = a.options[Math.max(a.selectedIndex, 0)];
        if (c) {
            if (b.innerHTML != "" && c.innerHTML != b.innerHTML) {
                this.Fa(a, "onchange-callback");
            }
            b.innerHTML = c.innerHTML;
        }
    };
    r.Mi = function () {
        var a = Tn.getInstance();
        var b = G(Y(a, "checkbox"));
        z(b, a.$b, a);
        Un();
        Vn();
    };
    function Un() {
        var a = Tn.getInstance();
        var b = G(Y(a, "radio"));
        z(b, a.Hj, a);
    }
    function Vn() {
        var a = Tn.getInstance();
        var b = G(Y(a, "select-element"));
        z(b, a.ib, a);
    }
    function Wn() {
        this.b = {};
    }
    y(Wn, Cn);
    ca(Wn);
    r = Wn.prototype;
    r.Y = "hovercard";
    r.register = function () {
        Z(this, "mouseenter", this.Wi, "target");
        Z(this, "mouseleave", this.Yi, "target");
        Z(this, "mouseenter", this.Xi, "card");
        Z(this, "mouseleave", this.Zi, "card");
    };
    r.Wi = function (a) {
        if (Xn != a) {
            if (Xn) {
                this.hide(Xn);
                Xn = n;
            }
            var b = v(this.show, this, a);
            var c = parseInt(this.o(a, "delay-show"), 10);
            var b = P(b, c > -1 ? c : 200);
            Q(a, "card-timer", b.toString());
            Xn = a;
            if (a.alt) {
                Q(a, "card-alt", a.alt);
                a.alt = "";
            }
            if (a.title) {
                Q(a, "card-title", a.title);
                a.title = "";
            }
        }
    };
    r.Yi = function (a) {
        var b = parseInt(this.o(a, "card-timer"), 10);
        we(b);
        this.aa(a).isCardHidable = l;
        b = parseInt(this.o(a, "delay-hide"), 10);
        P(v(this.qi, this, a), b > -1 ? b : 200);
        if ((b = this.o(a, "card-alt"))) {
            a.alt = b;
        }
        if ((b = this.o(a, "card-title"))) {
            a.title = b;
        }
    };
    r.qi = function (a) {
        if (this.aa(a).isCardHidable) {
            this.hide(a);
            Xn = n;
        }
    };
    r.Xi = function (a) {
        if (a) {
            a.cardRootNode.isCardHidable = p;
        }
    };
    r.Zi = function (a) {
        if (a) {
            this.hide(a.cardTargetNode);
        }
    };
    var Xn = n;
    function Yn() {
        this.b = {};
    }
    y(Yn, kn);
    ca(Yn);
    r = Yn.prototype;
    r.Y = "legacy-slider";
    r.register = function () {
        Z(this, "click", this.Vi, "num");
        Z(this, "click", this.aj, "prev");
        Z(this, "click", this.$i, "next");
        Z(this, "mouseover", this.bj, "ajax-trigger");
    };
    r.Vi = function (a) {
        if (a) {
            var b = this.aa(a);
            a = parseInt(this.o(a, "slider-num"), 10);
            if (isNaN(a) || a < 0) {
                a = 0;
            }
            this.cd(b, a);
        }
    };
    r.$i = function (a, b, c) {
        if (a) {
            a = this.aa(a);
            if (D(a, Y(this, "fluid"))) {
                if (a) {
                    var d = this.getBodyElement(a);
                    b = Zn(this, d);
                    var e = $n(this, b);
                    var f = e.length > 0;
                    b = parseInt(this.o(a, "slider-offset"), 10);
                    if (isNaN(b) || b > 0) {
                        b = 0;
                    }
                    var k = ao(this, a);
                    if (f) {
                        d = bo(this, a, e);
                        k = Math.floor(k / d);
                        b = Math.abs(Math.floor(b / d)) - 1;
                        co(this, a, (b >= 0 ? b : 0) + k);
                    } else {
                        e = eo(this, a) ? d.scrollHeight : d.scrollWidth;
                        if (this.Qd && document.documentMode < 8) {
                            if (Math.abs(b - k) < e) {
                                b -= k;
                            }
                        } else if (d.offsetWidth < e) {
                            b -= k;
                        }
                        fo(this, a, b);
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
                this.cd(a, b);
            }
            c.preventDefault();
        }
    };
    r.aj = function (a, b, c) {
        if (a) {
            a = this.aa(a);
            if (D(a, Y(this, "fluid"))) {
                if (a) {
                    b = this.getBodyElement(a);
                    b = Zn(this, b);
                    var d = $n(this, b);
                    var e = d.length > 0;
                    b = parseInt(this.o(a, "slider-offset"), 10);
                    if (isNaN(b) || b > 0) {
                        b = 0;
                    }
                    var f = ao(this, a);
                    if (e) {
                        d = bo(this, a, d);
                        f = Math.floor(f / d);
                        b = Math.abs(Math.floor(b / d)) - 1;
                        co(this, a, (b >= 0 ? b : 0) - f);
                    } else {
                        b += f;
                        if (b > 0) {
                            b = 0;
                        }
                        fo(this, a, b);
                    }
                }
            } else if (a) {
                b = parseInt(this.o(a, "slider-current"), 10);
                if (isNaN(b) || b < 0) {
                    b = 0;
                }
                b = Math.max(b - 1, 0);
                this.cd(a, b);
            }
            c.preventDefault();
        }
    };
    r.bj = function (a) {
        if ((a = this.aa(a))) {
            var b = Y(this, "ajax-trigger");
            var c = G(b, a);
            z(c, function (a) {
                C(a, b);
            });
            go(this, a);
        }
    };
    function go(a, b, c) {
        var d = a.o(b, "slider-ajax-url");
        if (d && !a.o(b, "slider-loaded")) {
            Q(b, "slider-loaded", "true");
            X(d, {
                S: a,
                C: function (a, d) {
                    var k = kd(d.slides_html);
                    var m = H(Y(this, "slides"), b);
                    if (m && k) {
                        ld(m, k);
                    }
                    if (c) {
                        c();
                    }
                }
            });
        }
    }
    function eo(a, b) {
        return D(b, Y(a, "vertical"));
    }
    function ao(a, b) {
        var c = a.getBodyElement(b);
        if (eo(a, b)) {
            return c.offsetHeight;
        } else {
            return c.offsetWidth;
        }
    }
    r.cd = function (a, b) {
        if (a) {
            if (this.o(a, "slider-ajax-url") && !this.o(a, "slider-loaded")) {
                go(this, a, v(this.cd, this, a, b));
            } else {
                ho(this, a, b);
            }
        }
    };
    function ho(a, b, c) {
        var d = ad(n, Y(a, "num"), b);
        var e = Y(a, "num-current");
        var f;
        z(
            d,
            function (a) {
                f = this.o(a, "slider-num") == c;
                cc(a, e, f);
                if (D(a, "yt-uix-button")) {
                    cc(a, "yt-uix-button-toggled", f);
                }
            },
            a
        );
        var d = H(Y(a, "slides"), b);
        var k = eo(a, b);
        if (d) {
            var m = Zn(a, d);
            if (m) {
                var q = c * -1 * (k ? m.offsetHeight : m.offsetWidth) + "px";
                if (k) {
                    d.style.top = q;
                } else if (Hf(m)) {
                    d.style.right = q;
                } else {
                    d.style.left = q;
                }
            }
        }
        if ((d = H("yt-uix-pager-current-page", b))) {
            d.innerHTML = c + 1;
        }
        Q(b, "slider-current", c + "");
        io(a, b);
    }
    function io(a, b) {
        if (b) {
            var c = parseInt(a.o(b, "slider-current"), 10);
            var d = parseInt(a.o(b, "slider-slides"), 10);
            var e = G(Y(a, "next"), b);
            var f = G(Y(a, "prev"), b);
            z(e, function (a) {
                a.disabled = p;
            });
            z(f, function (a) {
                a.disabled = p;
            });
            if (c == 0) {
                z(f, function (a) {
                    a.disabled = l;
                });
            }
            if (c == d - 1) {
                z(e, function (a) {
                    a.disabled = l;
                });
            }
        }
    }
    function co(a, b, c) {
        if (b) {
            var d = a.getBodyElement(b);
            var d = Zn(a, d);
            var e = $n(a, d);
            if (!(e.length <= 0)) {
                if (c >= e.length) {
                    c = e.length - 1;
                }
                var f = parseInt(a.o(b, "slider-offset"), 10);
                if (isNaN(f) || f > 0) {
                    f = 0;
                }
                var d = ao(a, b);
                var k = bo(a, b, e);
                var f = Math.abs(Math.floor(f / k)) - 1;
                if (c > (f >= 0 ? f : 0)) {
                    var f = Math.floor(d / k);
                    var m = e.length;
                    if (c + f > m) {
                        c = m - f + 1;
                    }
                }
                if (c < 0) {
                    c = 0;
                }
                c = e[c];
                f = Hf(b) ? c.offsetLeft - d + k + 10 : (c.offsetLeft - 10) * -1;
                fo(a, b, f);
            }
        }
    }
    function fo(a, b, c) {
        if (b) {
            if (isNaN(c)) {
                c = 0;
            }
            var d = a.getBodyElement(b);
            var d = Zn(a, d);
            a = ad(n, Y(a, "title"), d);
            var e = Hf(b) ? "right" : "left";
            d.style[e] = c + "px";
            z(a, function (a) {
                a.style[e] = c * -1 + "px";
            });
            Q(b, "slider-offset", c + "");
        }
    }
    r.getBodyElement = function (a) {
        return H(Y(this, "body"), a);
    };
    function Zn(a, b) {
        return H(Y(a, "slide"), b);
    }
    function $n(a, b) {
        return ad(n, Y(a, "slide-unit"), b);
    }
    function bo(a, b, c) {
        if (c.length == 0) {
            return 0;
        }
        a = eo(a, b);
        b = c[0];
        var d = a ? b.offsetHeight : b.offsetWidth;
        if (c.length > 1) {
            c = c[1];
            d = a ? c.offsetTop - b.offsetHeight : Hf(b) ? b.offsetLeft - c.offsetLeft : c.offsetLeft - b.offsetLeft;
        }
        return d;
    }
    function jo(a, b) {
        this.b = a;
        this.i = p;
        this.g = new Pg();
        T(this.b, "click", v(this.Hg, this), "yt-dialog-dismiss");
        ko(this, "content");
        this.j = b;
    }
    var lo = {
        LOADING: "loading",
        Rj: "content",
        nm: "working"
    };
    function mo(a, b) {
        a.g.ga("post-all", b);
    }
    function ko(a, b) {
        var c = H("yt-dialog-fg-content", a.b);
        var d = [];
        hc(lo, function (a) {
            d.push("yt-dialog-show-" + a);
        });
        bc(c, d, "yt-dialog-show-" + b);
    }
    r = jo.prototype;
    r.show = function () {
        if (!this.i) {
            no(this);
            this.i = l;
        }
        if (document.activeElement && document.activeElement != document.body) {
            document.activeElement.blur();
        }
        if (!this.e) {
            this.e = F("yt-dialog-bg");
            if (!this.e) {
                this.e = document.createElement("div");
                this.e.id = "yt-dialog-bg";
                this.e.className = "yt-dialog-bg";
                document.body.appendChild(this.e);
            }
        }
        var a = window;
        var b = a.document;
        var c = 0;
        if (b) {
            var a = dd(a).height;
            var c = b.body;
            var d = b.documentElement;
            if (ed(b) && d.scrollHeight) {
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
        this.e.style.height = c + "px";
        U.show(this.e);
        this.te();
        b = oo(this);
        po(b);
        if (!this.j) {
            S(document, "keydown", v(this.ie, this));
        }
        b = this.b;
        a = V("player-added", this.te, this);
        Q(b, "player-ready-pubsub-key", a);
        U.show(this.b);
        Gn(Hn.getInstance());
        Gn(Wn.getInstance());
    };
    r.ra = function () {
        return U.ra(this.b);
    };
    function qo() {
        var a = G("yt-dialog");
        return Gb(a, function (a) {
            return U.ra(a);
        });
    }
    function no(a) {
        var b = qn.getInstance();
        a = G(Y(b, "menu"), a.b);
        z(a, function (a) {
            a = sn(b, a);
            Q(a, "button-menu-root-container", "yt-dialog-base");
        });
    }
    r.te = function () {
        function a(a) {
            cc(a, "off-screen", !Ne(a, c));
        }
        var b = document.getElementsByTagName("object");
        var c = this.b;
        z(document.getElementsByTagName("embed"), a);
        z(b, a);
    };
    function ro() {
        function a(a) {
            C(a, "off-screen");
        }
        var b = document.getElementsByTagName("object");
        z(document.getElementsByTagName("embed"), a);
        z(b, a);
    }
    function oo(a) {
        var b = ad("iframe", n, a.b);
        z(
            b,
            function (a) {
                var b = R(a, "onload");
                if (b && (b = t(b))) {
                    S(a, "load", b);
                }
                if ((b = R(a, "src"))) {
                    a.src = b;
                }
            },
            a
        );
        return Rb(b);
    }
    function po(a) {
        z(document.getElementsByTagName("iframe"), function (b) {
            if (Db(a, b) == -1) {
                A(b, "iframe-hid");
            }
        });
    }
    function so() {
        var a = G("iframe-hid");
        z(a, function (a) {
            C(a, "iframe-hid");
        });
    }
    r.Hg = function (a) {
        a = a.currentTarget;
        if (!a.disabled) {
            a = R(a, "action") || "";
            to(this, a);
        }
    };
    function to(a, b) {
        a.g.L("pre-all");
        a.g.L("pre-" + b);
        U.hide(a.b);
        Gn(Hn.getInstance());
        Gn(Wn.getInstance());
        if (!qo()) {
            U.hide(a.e);
            ro();
            so();
        }
        if (!a.j) {
            cf(document, "keydown", v(a.ie, a));
        }
        var c = a.b;
        if (c) {
            var d = R(c, "player-ready-pubsub-key");
            if (d) {
                Rg(d);
                Fe(c, "player-ready-pubsub-key");
            }
        }
        a.g.L("post-all");
        a.g.L("post-" + b);
    }
    r.setTitle = function (a) {
        xd(H("yt-dialog-title", this.b), a);
    };
    r.ie = function (a) {
        if (a.keyCode == 27) {
            to(this, "cancel");
        }
    };
    x("yt.ui.Dialog", jo);
    function uo() {
        this.b = {};
    }
    y(uo, kn);
    ca(uo);
    r = uo.prototype;
    r.Na = n;
    r.Ub = n;
    r.Y = "overlay";
    r.register = function () {
        Z(this, "click", this.Wf, "target");
        Z(this, "click", this.hide, "close");
        vo(this);
    };
    r.Wf = function (a) {
        if (!this.Na || !this.Na.ra()) {
            var b = this.aa(a);
            a = wo(b, a);
            if (!b) {
                b = a ? a.overlayParentNode : n;
            }
            if (b && a) {
                var c = !!this.o(b, "disable-shortcuts") || p;
                this.Na = new jo(a, c);
                this.Ub = b;
                var d = H("yt-dialog-fg", a);
                if (d) {
                    var e = this.o(b, "overlay-class") || "";
                    var f = this.o(b, "overlay-style") || "default";
                    var k = this.o(b, "overlay-shape") || "default";
                    A(d, e, Y(this, f), Y(this, k));
                }
                this.Na.show();
                vo(this);
                if (!c) {
                    c = v(function (a) {
                        if (D(a.target, "yt-dialog-base")) {
                            xo(this);
                        }
                    }, this);
                    a = H("yt-dialog-base", a);
                    S(a, "click", c);
                }
                this.Fa(b, "overlay-shown");
                Gn(Hn.getInstance());
            }
        }
    };
    function vo(a) {
        if (!a.e) {
            a.e = V("yt-uix-overlay-hide", yo);
        }
        if (a.Na) {
            mo(a.Na, function () {
                var a = uo.getInstance();
                a.Ub = n;
                a.Na = n;
            });
        }
    }
    function xo(a) {
        if (a.Na) {
            var b = a.Ub;
            to(a.Na, "overlayhide");
            a.Fa(b, "overlay-hidden");
            a.Ub = n;
            a.Na = n;
        }
    }
    function wo(a, b) {
        var c;
        if (a) {
            if ((c = H("yt-dialog", a))) {
                var d = F("body-container");
                if (d) {
                    d.appendChild(c);
                    a.overlayContentNode = c;
                    c.overlayParentNode = a;
                }
            } else {
                c = a.overlayContentNode;
            }
        } else if (b) {
            c = J(b, "yt-dialog");
        }
        return c;
    }
    function zo() {
        var a = uo.getInstance();
        if (a.Ub) {
            a = H("yt-dialog-fg-content", a.Ub.overlayContentNode);
        } else {
            t: {
                if ((a = G("yt-dialog-fg-content"))) {
                    for (var b = 0; b < a.length; b++) {
                        var c = J(a[b], "yt-dialog");
                        if (U.ra(c)) {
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
    r.hide = function () {
        W("yt-uix-overlay-hide");
    };
    function yo() {
        xo(uo.getInstance());
    }
    r.show = function (a) {
        this.Wf(a);
    };
    function Ao() {
        this.b = {};
    }
    y(Ao, kn);
    ca(Ao);
    Ao.prototype.Y = "redirect-link";
    Ao.prototype.register = function () {
        Z(this, "click", this.e);
    };
    Ao.prototype.e = function (a) {
        if (!R(a, "redirect-href-updated")) {
            Q(a, "redirect-href-updated", "true");
            var b = L("XSRF_REDIRECT_TOKEN");
            var c = L("XSRF_FIELD_NAME");
            if (b && c) {
                var d = {};
                d.q = a.href;
                d[c] = b;
                a.href = og("/redirect", d);
            }
        }
    };
    function Bo() {
        this.b = {};
    }
    y(Bo, kn);
    ca(Bo);
    r = Bo.prototype;
    r.Y = "scroller";
    r.register = function () {
        Z(this, "mouseenter", this.tj);
        Z(this, "mouseleave", this.uj);
    };
    r.tj = function (a) {
        var b = S(a, "mousewheel", v(this.pj, this, a));
        Q(a, "scroller-mousewheel-listener", b);
        b = S(a, "scroll", v(this.qj, this, a));
        Q(a, "scroller-scroll-listener", b);
    };
    r.uj = function (a) {
        $e(this.o(a, "scroller-mousewheel-listener") || "");
        Q(a, "scroller-mousewheel-listener", "");
        $e(this.o(a, "scroller-scroll-listener") || "");
        Q(a, "scroller-scroll-listener", "");
    };
    r.pj = function (a, b) {
        b.preventDefault();
        if (b.wheelDeltaY) {
            a.scrollTop = a.scrollTop + b.wheelDeltaY;
        }
    };
    r.qj = function (a) {
        this.Fa(a, "scroll-action");
    };
    function Co() {
        this.b = {};
    }
    y(Co, kn);
    ca(Co);
    Co.prototype.Y = "sessionlink";
    Co.prototype.register = function () {
        Z(this, "mousedown", this.e);
        Z(this, "click", this.e);
    };
    Co.prototype.e = function (a) {
        Do(a);
    };
    function Do(a) {
        var b = R(a, "sessionlink-target") || a.href;
        if (b) {
            a = R(a, "sessionlink") || "";
            a = kg(a);
            nm(b, a);
        }
    }
    var Eo = typeof DOMTokenList != "undefined";
    var Fo = Eo
        ? function (a) {
              return a.classList;
          }
        : function (a) {
              a = a.className;
              return (u(a) && a.match(/\S+/g)) || [];
          };
    var Go = Eo
        ? function (a, b) {
              return a.classList.contains(b);
          }
        : function (a, b) {
              return Lb(Fo(a), b);
          };
    var Ho = Eo
        ? function (a, b) {
              a.classList.add(b);
          }
        : function (a, b) {
              if (!Go(a, b)) {
                  a.className += a.className.length > 0 ? " " + b : b;
              }
          };
    var Io = Eo
        ? function (a, b) {
              a.classList.remove(b);
          }
        : function (a, b) {
              if (Go(a, b)) {
                  a.className = Eb(Fo(a), function (a) {
                      return a != b;
                  }).join(" ");
              }
          };
    function Jo(a, b, c) {
        if (c) {
            Ho(a, b);
        } else {
            Io(a, b);
        }
    }
    function Ko() {
        this.b = {};
    }
    y(Ko, kn);
    ca(Ko);
    r = Ko.prototype;
    r.Y = "slider";
    r.register = function () {
        Z(this, "click", this.kj, "prev");
        Z(this, "click", this.jj, "next");
        S(window, "resize", v(this.fj, this));
    };
    r.Md = function () {
        var a = G(Y(this));
        z(
            a,
            function (a) {
                var c = H(Y(this, "body"), a);
                var d = Rb(G(Y(this, "item"), a));
                var e = Hf(a) ? Lo(a, c, d) : Mo(a, c, d);
                var c = Hf(a) ? Mo(a, c, d) : Lo(a, c, d);
                Jo(a, Y(this, "at-head"), e == d[0]);
                Jo(a, Y(this, "at-tail"), c == d[d.length - 1]);
            },
            this
        );
    };
    r.fj = function () {
        we(this.e);
        this.e = P(v(this.Md, this), 200);
    };
    function No(a, b, c) {
        var d = a.aa(b);
        if (!Go(d, Y(a, "is-moving"))) {
            b = H(Y(a, "list"), d);
            var e = H(Y(a, "body"), d);
            var f = Rb(G(Y(a, "item"), d));
            if (f) {
                if (c == "forward") {
                    c = Hf(d) ? Mo(d, e, f) : Lo(d, e, f);
                    c = c.nextElementSibling != h ? c.nextElementSibling : td(c.nextSibling, l);
                    if (!c) {
                        return;
                    }
                    var k = Oo(a, c, e, f);
                } else if (c == "back") {
                    c = Hf(d) ? Lo(d, e, f) : Mo(d, e, f);
                    c = c.previousElementSibling != h ? c.previousElementSibling : td(c.previousSibling, p);
                    if (!c) {
                        return;
                    }
                    k = Po(a, c, e, f);
                }
                Ho(d, Y(a, "is-moving"));
                if (Hf(d)) {
                    b.style.right = (parseInt(b.style.right, 10) || 0) - k + "px";
                } else {
                    b.style.left = (parseInt(b.style.left, 10) || 0) + k + "px";
                }
                var m = P(v(a.Af, a, d), 510);
                Ze(
                    b,
                    zj,
                    v(function () {
                        we(m);
                        this.Af(d);
                    }, a)
                );
            }
        }
    }
    r.jj = function (a) {
        No(this, a, "forward");
    };
    r.kj = function (a) {
        No(this, a, "back");
    };
    function Mo(a, b, c) {
        function d(a) {
            return Kf(a) >= e;
        }
        var e = Kf(b);
        if (Hf(a)) {
            return Kb(c, d);
        } else {
            return Ib(c, d);
        }
    }
    function Lo(a, b, c) {
        function d(a) {
            return Kf(a) + a.offsetWidth <= e;
        }
        var e = Kf(b) + b.offsetWidth;
        if (Hf(a)) {
            return Ib(c, d);
        } else {
            return Kb(c, d);
        }
    }
    function Po(a, b, c, d) {
        var e;
        var f = a.aa(b);
        e = Kf(c);
        var k = e + c.offsetWidth;
        var m = Kf(b);
        b = m + b.offsetWidth;
        var q = d[0];
        d = Kf(q);
        q = d + q.offsetWidth;
        if (Hf(f)) {
            c = a.Vd(f, c) - m;
            e = k - q;
        } else {
            c = a.Wd(f, c) - b;
            e -= d;
        }
        Jo(f, Y(a, "at-tail"), p);
        if (Math.abs(c) < Math.abs(e)) {
            return c;
        }
        Jo(f, Y(a, "at-head"), l);
        return e;
    }
    function Oo(a, b, c, d) {
        var e;
        var f = a.aa(b);
        e = Kf(c);
        var k = e + c.offsetWidth;
        var m = Kf(b);
        b = m + b.offsetWidth;
        var q = d[d.length - 1];
        d = Kf(q);
        q = d + q.offsetWidth;
        if (Hf(f)) {
            c = a.Wd(f, c) - b;
            e -= d;
        } else {
            c = a.Vd(f, c) - m;
            e = k - q;
        }
        Jo(f, Y(a, "at-head"), p);
        if (Math.abs(c) < Math.abs(e)) {
            return c;
        }
        Jo(f, Y(a, "at-tail"), l);
        return e;
    }
    r.Vd = function (a, b) {
        return Kf(b);
    };
    r.Wd = function (a, b) {
        return Kf(b) + b.offsetWidth;
    };
    r.Af = function (a) {
        Io(a, Y(this, "is-moving"));
    };
    function Qo(a) {
        var b = hg(
            "/signin?context=popup",
            "next",
            document.location.protocol + "//" + document.domain + "/post_login"
        );
        var b = hg(b, "feature", "sub_button");
        if ((b = window.open(b, "loginPopup", "width=375,height=440,resizable=yes,scrollbars=yes", l))) {
            var c = V("LOGGED_IN", function (b) {
                Rg(L("LOGGED_IN_PUBSUB_KEY"));
                a(b);
            });
            re("LOGGED_IN_PUBSUB_KEY", c);
            b.moveTo((screen.width - 375) / 2, (screen.height - 440) / 2);
        }
    }
    x("yt.pubsub.publish", W);
    function Ro() {
        this.b = {};
    }
    y(Ro, kn);
    ca(Ro);
    r = Ro.prototype;
    r.Y = "tooltip";
    r.ed = 0;
    r.register = function () {
        Z(this, "mouseover", this.Df);
        Z(this, "mouseout", this.Xd);
        Z(this, "click", this.Xd);
        Z(this, "touchstart", this.Si);
        Z(this, "touchend", this.Ff);
        Z(this, "touchcancel", this.Ff);
    };
    r.Yd = function () {
        return !this.Qd || Oc.indexOf("6") != 0;
    };
    r.Df = function (a) {
        if (!this.ed || !(w() - this.ed < 1000)) {
            var b = parseInt(this.o(a, "tooltip-hide-timer"), 10);
            if (b) {
                Fe(a, "tooltip-hide-timer");
                we(b);
            }
            var b = v(function () {
                So(this, a);
                Fe(a, "tooltip-show-timer");
            }, this);
            var c = parseInt(this.o(a, "tooltip-show-delay"), 10) || 0;
            var b = P(b, c);
            Q(a, "tooltip-show-timer", b.toString());
            if (a.title) {
                Q(a, "tooltip-text", a.title);
                a.title = "";
            }
        }
    };
    r.Xd = function (a) {
        var b = parseInt(this.o(a, "tooltip-show-timer"), 10);
        if (b) {
            we(b);
            Fe(a, "tooltip-show-timer");
        }
        b = v(function () {
            To(this, a);
            Fe(a, "tooltip-hide-timer");
        }, this);
        b = P(b, 50);
        Q(a, "tooltip-hide-timer", b.toString());
        if ((b = this.o(a, "tooltip-text"))) {
            a.title = b;
        }
    };
    r.Si = function (a, b) {
        this.ed = 0;
        var c = fn(b, Y(this), n[0].target);
        this.Df(c);
    };
    r.Ff = function (a, b) {
        this.ed = w();
        var c = fn(b, Y(this), n[0].target);
        this.Xd(c);
    };
    function Uo(a, b, c) {
        Q(b, "tooltip-text", c);
        a = a.o(b, "content-id");
        if ((a = F(a))) {
            a.innerHTML = c;
        }
    }
    function So(a, b) {
        if (b) {
            var c = a.o(b, "tooltip-text") || b.title;
            if (c) {
                var d = F(Vo(a, b));
                if (!d) {
                    d = document.createElement("div");
                    d.id = Vo(a, b);
                    d.className = Y(a, "tip");
                    var e = document.createElement("div");
                    e.className = Y(a, "tip-body");
                    var f = document.createElement("div");
                    f.className = Y(a, "tip-arrow");
                    var k = document.createElement("div");
                    k.className = Y(a, "tip-content");
                    var m = Wo(a, b);
                    var q = Vo(a, b, "content");
                    k.id = q;
                    Q(b, "content-id", q);
                    e.appendChild(k);
                    if (m) {
                        d.appendChild(m);
                    }
                    d.appendChild(e);
                    d.appendChild(f);
                    (Te() || document.body).appendChild(d);
                    Uo(a, b, c);
                    if ((c = parseInt(a.o(b, "tooltip-max-width"), 10)) && e.offsetWidth > c) {
                        e.style.width = c + "px";
                        A(k, Y(a, "normal-wrap"));
                    }
                    k = D(b, Y(a, "reverse"));
                    if (!Xo(a, b, d, e, m, k)) {
                        Xo(a, b, d, e, m, !k);
                    }
                    var B = Y(a, "tip-visible");
                    P(function () {
                        A(d, B);
                    }, 0);
                }
            }
        }
    }
    function Xo(a, b, c, d, e, f) {
        cc(c, Y(a, "tip-reverse"), f);
        var k = 0;
        if (f) {
            k = 1;
        }
        var m = Pf(b);
        f = new ec((m.width - 10) / 2, f ? m.height : 0);
        var q = Gf(b);
        pn(new ec(q.x + f.x, q.y + f.y), c, k);
        k = dd(window);
        q = Lf(c);
        c = Pf(d);
        var B = Math.floor(c.width / 2);
        if (e) {
            e.style.left = "3px";
            e.style.height = c.height + "px";
            e.style.width = c.width + "px";
        }
        e = !!(k.height < q.y + m.height);
        m = !!(q.y < m.height);
        f = !!(q.x < B);
        k = !!(k.width < q.x + B);
        q = (c.width + 3) / -2 - -5;
        a = a.o(b, "force-tooltip-direction");
        if (a == "left" || f) {
            q = -5;
        } else if (a == "right" || k) {
            q = 20 - c.width - 3;
        }
        d.style.left = Math.floor(q) + "px";
        return !e && !m;
    }
    function To(a, b) {
        if (b) {
            var c = F(Vo(a, b));
            if (c) {
                Yo(c);
                qd(c);
                Fe(b, "content-id");
            }
        }
    }
    function Vo(a, b, c) {
        a = Y(a) + Ie(b);
        if (c) {
            a += "-" + c;
        }
        return a;
    }
    function Wo(a, b) {
        var c = n;
        if (wc && D(b, Y(a, "masked"))) {
            if ((c = F("yt-uix-tooltip-shared-mask"))) {
                c.parentNode.removeChild(c);
                U.show(c);
            } else {
                c = document.createElement("iframe");
                c.src = 'javascript:""';
                c.id = "yt-uix-tooltip-shared-mask";
                c.className = Y(a, "tip-mask");
            }
        }
        return c;
    }
    function Yo(a) {
        var b = F("yt-uix-tooltip-shared-mask");
        var c =
            b &&
            Fd(
                b,
                function (b) {
                    return b == a;
                },
                p,
                2
            );
        if (b && c) {
            b.parentNode.removeChild(b);
            U.hide(b);
            document.body.appendChild(b);
        }
    }
    function Zo() {
        this.b = {};
        this.e = [];
    }
    y(Zo, kn);
    ca(Zo);
    Zo.prototype.Y = "subscription-button";
    Zo.prototype.register = function () {
        Z(this, "click", this.Pe);
        this.e.push(
            V("subscription-subscribe-loading", this.Oe, this),
            V("subscription-subscribe-loaded", this.Ne, this),
            V("subscription-unsubscirbe-loading", this.Oe, this),
            V("subscription-unsubscribe-loaded", this.Ne, this),
            V("subscription-subscribe-success", this.Kh, this),
            V("subscription-unsubscribe-success", this.Lh, this),
            V("subscription-enable-ypc", this.Jh, this),
            V("subscription-disable-ypc", this.Ih, this)
        );
    };
    var $o = {
        sf: "hover-enabled",
        ri: "yt-uix-button-subscribe",
        ti: "yt-uix-button-subscribed",
        Pj: "ypc-enabled",
        lj: "yt-uix-button-subscription-container",
        mj: "yt-subscription-button-disabled-mask-container"
    };
    var ap = {
        Qj: "channel-external-id",
        vi: "subscriber_count_show_when_subscribed",
        wi: "subscriber_count_tooltip",
        xi: "subscriber_count_title",
        km: "href",
        Nf: "is-subscribed",
        lm: "sessionlink",
        yi: "style-type",
        Of: "subscription-id",
        mm: "target",
        Ai: "ypc-enabled",
        qf: "ypc-item-type",
        pf: "ypc-item-id",
        rf: "ypc-offers-url"
    };
    r = Zo.prototype;
    r.Pe = function (a) {
        var b = this.o(a, "href");
        if (b) {
            a = this.o(a, "target") || "_self";
            window.open(b, a);
        } else if (N("subscription_ajax")) {
            var b = this.dd(a);
            var c = this.o(a, "sessionlink");
            var d;
            if (this.o(a, "ypc-enabled")) {
                d = this.o(a, ap.qf);
                var e = this.o(a, ap.pf);
                var f = this.o(a, ap.rf);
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
                W("subscription-unsubscribe", b, e, d, a, c);
            } else {
                W("subscription-subscribe", b, d, a, c);
            }
        } else {
            bp(this, a);
        }
    };
    r.Oe = function (a) {
        this.ac(a, this.Jf, l);
    };
    r.Ne = function (a) {
        this.ac(a, this.Jf, p);
    };
    r.Kh = function (a, b) {
        this.ac(a, this.Kf, l, b);
    };
    r.Lh = function (a) {
        this.ac(a, this.Kf, p);
    };
    r.Jh = function (a) {
        this.ac(a, this.dj);
    };
    r.Ih = function (a) {
        this.ac(a, this.cj);
    };
    r.Kf = function (a, b, c) {
        if (b) {
            Q(a, ap.Nf, "true");
            if (c) {
                Q(a, ap.Of, c);
            }
        } else {
            Fe(a, ap.Nf);
            Fe(a, ap.Of);
        }
        cp(this, a);
    };
    r.dd = function (a) {
        return this.o(a, "channel-external-id");
    };
    r.Jf = function (a, b) {
        var c = J(a, $o.lj);
        cc(c, $o.mj, b);
        a.disabled = b;
    };
    function cp(a, b) {
        var c = a.o(b, ap.yi);
        var d = !!a.o(b, "is-subscribed");
        var c = "-" + c;
        var e = $o.ti + c;
        cc(b, $o.ri + c, !d);
        cc(b, e, d);
        if (a.o(b, ap.wi) && !a.o(b, ap.vi)) {
            c = Y(Ro.getInstance());
            cc(b, c, !d);
            b.title = d ? "" : a.o(b, ap.xi);
        }
        if (d) {
            P(function () {
                A(b, $o.sf);
            }, 1000);
        } else {
            C(b, $o.sf);
        }
    }
    r.dj = function (a) {
        var b = !!this.o(a, ap.qf);
        var c = !!this.o(a, ap.pf);
        var d = !!this.o(a, ap.rf);
        if (!this.o(a, "ypc-enabled") && b && c && d) {
            A(a, "ypc-enabled");
            Q(a, ap.Ai, "true");
        }
    };
    r.cj = function (a) {
        if (this.o(a, "ypc-enabled")) {
            C(a, "ypc-enabled");
            Fe(a, "ypc-enabled");
        }
    };
    function dp(a, b) {
        var c = G(Y(a));
        return Eb(
            c,
            function (a) {
                return b == this.dd(a);
            },
            a
        );
    }
    r.Lj = function (a, b, c) {
        var d = Ub(arguments, 2);
        z(
            a,
            function (a) {
                b.apply(this, Qb(a, d));
            },
            this
        );
    };
    r.ac = function (a, b, c) {
        var d = dp(this, a);
        var d = Qb([d], Ub(arguments, 1));
        this.Lj.apply(this, d);
    };
    function bp(a, b) {
        var c = v(function (a) {
            if (a.subscription_ajax) {
                te("subscription_ajax", a.subscription_ajax);
            }
            this.Pe(b);
        }, a);
        Qo(c);
    }
    var ep = [];
    var fp = [];
    function gp() {
        return J(H("subscription-preferences-overlay-content-container"), "yt-dialog");
    }
    function hp(a) {
        var b = gp();
        ip(l);
        uo.getInstance().show(b);
        b = {};
        b.session_token = N("subscription_ajax");
        b.s = a;
        X("/subscription_ajax?action_get_subscription_preferences_overlay=1", {
            method: "POST",
            K: b,
            C: function (a, b) {
                var e = b.content_html;
                var f = gp();
                ip(p);
                H("subscription-preferences-overlay-content", f).innerHTML = e;
                e = zo();
                e = H("overlay-confirmation-save-button", e);
                $e(fp);
                fp = [S(e, "click", jp)];
            },
            onError: function () {
                uo.getInstance().hide();
            }
        });
    }
    function ip(a) {
        var b = gp();
        var c = H("subscription-preferences-overlay-loading", b);
        var b = H("subscription-preferences-overlay-content", b);
        U.ja(c, a);
        U.ja(b, !a);
    }
    function kp(a) {
        var b = !!H("email-on-upload", a).checked;
        a = !!H("is-upload-only", a).checked;
        return {
            "email-on-upload": b,
            "is-upload-only": a
        };
    }
    function jp(a) {
        var b = J(a.currentTarget, "yt-dialog-fg");
        if (b) {
            a = R(a.currentTarget, "subscription-id");
            var c = kp(b);
            W("subscription-prefs", a, c["email-on-upload"], c["is-upload-only"], function () {
                var a = H("email-on-upload", b);
                a.checked = n["email-on-upload"];
                Tn.getInstance().$b(a);
                a = H("is-upload-only", b);
                a.checked = n["is-upload-only"];
                Tn.getInstance().$b(a);
            });
            uo.getInstance().hide();
        }
    }
    function lp() {
        this.b = {};
        this.e = [];
    }
    y(lp, kn);
    ca(lp);
    r = lp.prototype;
    r.Y = "subscription-preferences-button";
    r.register = function () {
        Z(this, "click", this.Rh);
        this.e.push(
            V("subscription-subscribe-success", this.Sh, this),
            V("subscription-unsubscribe-success", this.Th, this)
        );
    };
    r.Sh = function (a, b) {
        this.Lf(a, this.Mf, l, b);
    };
    r.Th = function (a) {
        this.Lf(a, this.Mf, p);
    };
    r.Rh = function (a) {
        a = this.o(a, "subscription-id");
        W("subscription-show-pref-overlay", a);
    };
    r.Mf = function (a, b, c) {
        if (c) {
            Q(a, "subscription-id", c);
        } else {
            Fe(a, "subscription-id");
        }
    };
    r.dd = function (a) {
        return this.o(a, "channel-external-id");
    };
    r.Lf = function (a, b, c) {
        var d = mp(this, a);
        var d = Qb([d], Ub(arguments, 1));
        this.Mj.apply(this, d);
    };
    function mp(a, b) {
        var c = G(Y(a));
        return Eb(
            c,
            function (a) {
                return b == this.dd(a);
            },
            a
        );
    }
    r.Mj = function (a, b, c) {
        var d = Ub(arguments, 2);
        z(
            a,
            function (a) {
                b.apply(this, Qb(a, d));
            },
            this
        );
    };
    function np(a, b, c) {
        window.location = og(a, b || {}) + (c || "");
    }
    function op(a, b) {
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
        var m;
        for (m in d) {
            switch (m) {
                case "width":
                case "height":
                case "top":
                case "left":
                    k.push(m + "=" + d[m]);
                    break;
                case "target":
                case "noreferrer":
                    break;
                default:
                    k.push(m + "=" + (d[m] ? 1 : 0));
            }
        }
        m = k.join(",");
        if (d.noreferrer) {
            if ((d = e.open("", f, m))) {
                if (E && c.indexOf(";") != -1) {
                    c = "'" + c.replace(/'/g, "%27") + "'";
                }
                d.opener = n;
                c = ob(c);
                d.document.write('<META HTTP-EQUIV="refresh" content="0; url=' + c + '">');
                d.document.close();
            }
        } else {
            d = e.open(c, f, m);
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
    function pp() {
        this.b = {};
    }
    y(pp, kn);
    ca(pp);
    pp.prototype.Y = "tile";
    pp.prototype.register = function () {
        Z(this, "click", this.e);
    };
    pp.prototype.e = function (a, b, c) {
        if (!Ed(c.target, "a") && !Ed(c.target, "button") && (a = H(Y(this, "link"), a))) {
            if (E && !Qc(9)) {
                a.click();
            } else {
                if (D(a, "yt-uix-sessionlink")) {
                    Do(a);
                }
                np(a.href);
            }
        }
    };
    function qp(a) {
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
    var rp;
    var sp;
    var tp = 0;
    var up = 0;
    var vp = 0;
    var wp = p;
    var xp = [];
    function yp(a, b) {
        wp = l;
        rp = b;
        sp = a;
        tp = b.y + a.height + up;
        zp();
        if (L("MEASURE_THUMBNAIL_DELAY_LOAD")) {
            Em("tdl");
        }
    }
    function Ap(a) {
        sp = a;
        if (rp) {
            Bp(rp.y + a.height + up);
        }
    }
    function Cp(a) {
        rp = a;
        if (sp) {
            Bp(a.y + sp.height + up);
        }
    }
    function Bp(a) {
        var b = vp;
        var c = Math.abs(b - a);
        if (!b || c >= 400) {
            c = Dp(a);
            for (b = Dp(b); b < c;) {
                Dh("thumb-group-" + c);
                c--;
            }
            vp = a;
        }
    }
    function Ep(a) {
        Fp(function (a, c) {
            var d = R(a, "group-key");
            if (d) {
                Ch(a, d);
                Fe(a, "group-key");
            }
            a.src = c;
        }, a);
    }
    function zp(a, b) {
        Gp(a, b);
        if (sp && rp) {
            for (var c = Dp(rp.y + sp.height + up); c >= 0; c--) {
                Dh("thumb-group-" + c);
            }
        }
    }
    function Gp(a, b) {
        if (wp) {
            Fp(function (a, d) {
                var e = R(a, "group-key");
                if (!R(a, "thumb-manual") && (!e || !!b)) {
                    if (e) {
                        Ch(a, e);
                    }
                    e = "thumb-group-" + Dp(U.Rf(a).y);
                    Bh(a, d, e);
                    Q(a, "group-key", e);
                }
            }, a);
        }
    }
    function Fp(a, b) {
        var c = ad("img", n, b);
        z(c, function (b) {
            var c = R(b, "thumb");
            if (c) {
                a.call(s, b, c);
            }
        });
    }
    function Dp(a) {
        return Math.ceil(Math.max(0, a - tp) / 400);
    }
    function Hp() {
        return L("PLAYER_REFERENCE");
    }
    function Ip(a, b) {
        this.b = new jo(a, l);
        this.j = b;
        this.k = this.i = this.e = this.fa = "";
    }
    var Jp = [];
    var Kp = [];
    var Lp = n;
    function Mp(a, b, c, d, e) {
        var f = F("feed-privacy-lb");
        if (f) {
            Lp = new Ip(f, a);
            Lp.fa = b || "";
            Lp.k = c || "";
            Lp.e = d || "";
            Lp.i = e || "";
            a = Lp;
            Gh(L("FEED_PRIVACY_CSS_URL"));
            Np(a, n, {
                channel_id: a.e,
                setting_type: a.j,
                time_created: a.k,
                playlist_id: a.i,
                video_id: a.fa
            });
        }
    }
    function Op(a) {
        Mp("SUBSCRIPTIONS", h, h, a);
    }
    function Pp(a, b) {
        Mp("COMMENTS", a, b);
    }
    function Qp(a) {
        Mp("LIKES", a);
    }
    function Rp(a) {
        Mp("FAVORITES", a);
    }
    function Sp(a, b) {
        Mp("PLAYLISTS", a, h, h, b);
    }
    function Np(a, b, c) {
        b = b || {};
        c = c || {};
        c.session_token = N("feed_privacy_ajax");
        a = {
            method: "POST",
            format: "XML",
            M: b,
            K: c,
            C: v(a.F, a),
            onError: v(a.B, a)
        };
        X("/feed_privacy_ajax", a);
    }
    Ip.prototype.F = function (a) {
        var b = sh(a);
        a = vh(b, "invalid_request");
        var c = vh(b, "missing_setting_type");
        var d = vh(b, "already_seen_dialog");
        if (!a && !c && !d) {
            a = F("feed-privacy-dialog");
            c = Hp();
            if ((d = vh(b, "success_message"))) {
                var e = F("alerts");
                var b = vh(b, "alert_template");
                var f = document.createElement("div");
                f.innerHTML = b;
                b = sd(f);
                if (e) {
                    b.removeAttribute("id");
                    C(b, "yt-alert-warn");
                    A(b, "yt-alert-success");
                    var f = H("yt-alert-message", b);
                    var k = H("yt-alert-content", b);
                    (f || k).innerHTML = d;
                    e.appendChild(b);
                    U.show(b);
                }
                for (var m in We) {
                    if (We[m][0] == a) {
                        $e(m);
                    }
                }
                window.scroll(0, 0);
                to(this.b, "cancel");
                if (c && c.playVideo) {
                    c.playVideo();
                }
            } else {
                if (c && c.pauseVideo) {
                    c.pauseVideo();
                }
                a.innerHTML = vh(b, "html_content");
                Kp.push(T(a, "click", v(this.g, this, p), "make-activity-public-button"));
                Kp.push(T(a, "click", v(this.g, this, l), "make-activity-private-button"));
                Ep(a);
                ko(this.b, "content");
                this.b.show();
            }
        }
    };
    Ip.prototype.B = function () {
        to(this.b, "cancel");
    };
    Ip.prototype.g = function (a) {
        var b = {};
        b[a ? "action_make_private" : "action_make_public"] = "1";
        a = {
            setting_type: this.j
        };
        ko(this.b, "working");
        Np(this, b, a);
    };
    function Tp() {
        this.H = this.j = "";
        this.B = n;
        this.k = this.g = p;
        this.F = n;
        this.Z = this.ka = this.N = "";
    }
    r = Tp.prototype;
    r.ze = function () {
        return l;
    };
    r.Fh = function () {};
    r.we = function () {};
    r.close = function (a) {
        this.k = p;
        to(this.e, a || "close");
        this.Fh();
    };
    r.create = function (a, b, c, d) {
        if (this.k) {
            if (b) {
                this.B = b;
            }
            if (c) {
                this.F = c;
            }
            if (a && !this.g) {
                this.Gh({}, d);
            } else {
                this.Kd();
            }
        }
    };
    r.open = function (a, b, c, d, e, f, k, m, q) {
        this.j = a;
        this.N = b;
        this.ka = c;
        if (this.ze()) {
            t: {
                if (this.g) {
                    if (this.g) {
                        Up(this);
                    }
                } else {
                    this.i = F(this.j + "-lb");
                    if (!this.i) {
                        break t;
                    }
                    this.e = new jo(this.i, m);
                }
                Vp(this, "loading");
                try {
                    this.e.setTitle("");
                } catch (B) {}
                this.e.show();
                this.k = l;
            }
            if (d) {
                this.create(e, f, k, q);
            }
        }
    };
    r.Gh = function (a, b, c, d, e) {
        if (arguments.length) {
            Vp(this, e || "loading");
        }
        this.sendRequest_("XML", a, b, v(this.Ej, this, c || n), d);
    };
    function Vp(a, b) {
        switch (b) {
            case "content":
                ko(a.e, "content");
                break;
            case "loading":
                ko(a.e, "loading");
                break;
            case "working":
                ko(a.e, "working");
        }
    }
    function Up(a, b) {
        if (a.g) {
            var c = b || a.Z;
            if (c) {
                bc(a.b, a.H, c);
                a.H = c;
            }
        }
    }
    r.Kd = function (a) {
        if (a) {
            F(this.j + "-dialog").innerHTML = a;
        }
        this.b = H("yt-dialog-fg", this.i);
        a = H("yt-pd-params", this.i);
        this.Z = R(a, "start-page") || "";
        T(this.b, "click", v(this.Eg, this), "yt-pd-close");
        T(this.b, "click", v(this.Dg, this), "yt-pd-setclass");
        T(this.b, "click", v(this.Fg, this), "yt-pd-setpage");
        this.we();
        Vp(this, "content");
        this.g = l;
        Up(this);
    };
    r.Eg = function () {
        this.close("cancel");
    };
    r.Dg = function (a) {
        a = J(a.target, "yt-pd-setclass");
        var b = R(a, "off");
        if (b) {
            cc(this.b, b, p);
        }
        if ((a = R(a, "on"))) {
            cc(this.b, a, l);
        }
    };
    r.Fg = function (a) {
        a = J(a.target, "yt-pd-setpage");
        if ((a = R(a, "state-container-id"))) {
            Up(this, a);
        }
    };
    r.ff = function () {
        this.close();
    };
    r.Ej = function (a, b) {
        var c = sh(b);
        if (c) {
            var d = vh(c, "not_eligible");
            var e = vh(c, "error_message");
            if (d || e) {
                this.ff();
            } else {
                if (b) {
                    d = b.redirect_url;
                    if (!d) {
                        try {
                            d = vh(sh(b), "redirect_url");
                        } catch (f) {
                            d = n;
                        }
                    }
                    if (d) {
                        np(d);
                        d = l;
                    } else {
                        d = p;
                    }
                } else {
                    d = p;
                }
                if (!d) {
                    c = vh(c, "html_content") || h;
                    if (a) {
                        a(b, v(this.Kd, this, c));
                    } else {
                        this.Kd(c);
                    }
                }
            }
        }
    };
    r.sendRequest_ = function (a, b, c, d, e) {
        b = b || {};
        if (this.B) {
            b.feature = this.B;
        }
        if (this.F) {
            b.next = this.F;
        }
        c = c || {};
        c.session_token = N(this.ka);
        a = {
            format: a,
            method: "POST",
            onError: e || v(this.ff, this),
            C: d || ba,
            K: c,
            M: b
        };
        X(this.N, a);
    };
    var Wp = [];
    function Xp(a) {
        var b = ka(a);
        if (!Wp[b]) {
            Wp[b] = new a();
        }
        return Wp[b];
    }
    function Yp() {
        Tp.call(this);
        Gh(L("IDENTITY_PROMPT_CSS_URL"));
    }
    y(Yp, Tp);
    Yp.prototype.ze = function () {
        var a = Hp();
        if (a && a.pauseVideo) {
            a.pauseVideo();
        }
        return l;
    };
    Yp.prototype.we = function () {
        T(this.b, "click", v(this.ia, this), "identity-prompt-account-list-item");
    };
    Yp.prototype.ia = function () {
        F("identity-prompt-confirm-button").disabled = p;
    };
    function Zp(a) {
        this.e = this.i = p;
        this.g = n;
        this.b = [];
        if (a) {
            this.k();
            this.j();
        } else {
            a = F("body-container");
            this.b.push(T(a, "mousedown", v(this.k, this), "create-channel-lightbox"));
            this.b.push(T(a, "click", v(this.j, this), "create-channel-lightbox"));
        }
    }
    Zp.prototype.dispose = function () {
        $e(this.b);
        this.b = [];
    };
    Zp.prototype.k = function () {
        if (!this.i) {
            Gh(L("CREATE_CHANNEL_CSS_URL"));
            Eh(
                L("CREATE_CHANNEL_JS_URL"),
                v(function () {
                    this.i = l;
                    if (this.g) {
                        $p(this, this.g);
                    }
                }, this)
            );
        }
    };
    Zp.prototype.F = function () {
        var a = L("CREATE_CHANNEL_NEXT_URL");
        if (a) {
            if (a == "/") {
                np(a);
            } else {
                window.history.back();
            }
        }
    };
    Zp.prototype.j = function (a) {
        var b = "default";
        if (
            a &&
            ((a = R(a.currentTarget, "upsell")),
            a == "settings" || a == "upload" || a == "playlist" || a == "guide" || a == "comment")
        ) {
            b = a;
        }
        $p(this, b);
    };
    function $p(a, b) {
        if (a.i) {
            var c;
            switch (b) {
                case "settings":
                    c = "/profile";
                    break;
                case "guide":
                    c = L("CREATE_CHANNEL_NEXT_URL_GUIDE");
                    break;
                case "upload":
                    c = L("CREATE_CHANNEL_NEXT_URL_UPLOAD");
                    break;
                default:
                    c = document.location.href;
            }
            if (L("CREATE_CHANNEL_NEXT_URL")) {
                c = L("CREATE_CHANNEL_NEXT_URL");
            }
            var d = {
                method: "POST",
                M: {
                    action_get_type: 1
                },
                K: {
                    session_token: N("create_channel_ajax")
                },
                C: v(function (a, d) {
                    this.e = p;
                    var k = d.type;
                    if (k == 4 || k == 6) {
                        Xp(Tp).open(
                            "create-channel-identity",
                            "/create_channel_ajax",
                            "create_channel_ajax",
                            l,
                            l,
                            b,
                            c
                        );
                    } else {
                        var m = "yt.www.account.CreateChannelLightboxForm.init";
                        if (k == 2) {
                            m = "yt.www.account.CreateGplusDialog.init";
                        }
                        t(m)(this.F, b, c);
                    }
                }, a)
            };
            if (!a.e) {
                a.e = l;
                X("/create_channel_ajax", d);
            }
        } else {
            a.g = b;
        }
    }
    var aq;
    var bq;
    var cq;
    var dq;
    var eq = [];
    var fq = p;
    var gq = p;
    var hq = [];
    function iq() {
        var a = F("body-container");
        eq.push(T(a, "mousedown", jq, "link-gplus-lightbox"));
        eq.push(T(a, "click", kq, "link-gplus-lightbox"));
        hq.push(V("LINK-GPLUS-LOADER-DISMISS", lq));
        hq.push(V("LINK-GPLUS-LOADER-GOTO-CONTENT-STATE", mq));
        hq.push(V("LINK-GPLUS-LOADER-GOTO-WORKING-STATE", nq));
        hq.push(V("LINK-GPLUS-LOADER-SET-WAIT-CURSOR", oq));
        hq.push(V("LINK-GPLUS-LOADER-SHOW-DIALOG", pq));
    }
    function lq() {
        gq = l;
        to(bq, "cancel");
    }
    function mq() {
        ko(bq, "content");
    }
    function nq() {
        ko(bq, "working");
    }
    function oq(a) {
        if (a) {
            document.body.style.cursor = "wait";
        } else if (document.body.style.cursor == "wait") {
            document.body.style.cursor = "default";
        }
    }
    function jq() {
        if (!F("link-gplus-css")) {
            Eh(L("LINK_GPLUS_JS_URL"), qq);
            var a = L("LINK_GPLUS_CSS_URL");
            var b = ad("head", h, h)[0];
            var a = gd("link", {
                id: "link-gplus-css",
                rel: "stylesheet",
                href: a
            });
            pd(b, a);
        }
    }
    function qq() {
        fq = l;
        if (aq && fq) {
            rq();
        }
    }
    function kq(a) {
        if (!bq) {
            var b = F("link-gplus-lb");
            if (!b) {
                return;
            }
            bq = new jo(b, l);
        }
        if (a) {
            b = J(a.target, "link-gplus-lightbox");
            cq = D(b, "ignore-opt-out");
            dq = R(b, "upsell");
            a.preventDefault();
        } else {
            cq = p;
            dq = "signin";
            if ((a = L("ID_MERGE_FEATURE_TYPE"))) {
                dq = a;
            }
        }
        if (gq) {
            if (dq == "upload") {
                np("/my_videos_upload");
            }
        } else {
            aq = l;
            oq(l);
            if (fq) {
                rq();
            }
        }
    }
    function rq() {
        var a = "";
        if (dq == "upload") {
            a = "/my_videos_upload";
        } else if (dq == "settings") {
            a = "/account";
        } else if (dq == "active_signin" || dq == "plus_page") {
            a = L("LINK_GPLUS_NEXT_URL");
        }
        t("yt.www.account.LinkGplusDialog.fetchAndShow")(dq, a, cq);
    }
    function pq() {
        ko(bq, "content");
        bq.show();
        var a = H("yt-dialog-fg", F("link-gplus-lb"));
        var b = U.Rf(a);
        a.style.position = "fixed";
        a.style.top = "95px";
        if (b.x) {
            a.style.left = b.x + "px";
        }
    }
    function sq(a, b) {
        this.b = a;
        this.g = b;
        this.e = F("page");
        S(F("premium-yva-close"), "click", v(this.ve, this));
        if (of.getInstance().get("HIDDEN_MASTHEAD_ID") != this.b) {
            A(this.e, "masthead-ad-expanded");
        }
    }
    r = sq.prototype;
    r.Nj = function () {
        U.hide("ad_creative_1");
        W("ads-masthead-hide");
        zp(F("page"), l);
        if (this.g) {
            U.hide("ad_creative_collapse_btn_1");
        }
        U.show("ad_creative_expand_btn_1");
        C(this.e, "masthead-ad-expanded");
        tq(this.b);
        Lm("homepage_collapse_masthead_ad", h, h);
    };
    r.ve = function () {
        U.show("ad_creative_expand_btn_1");
        qd(F("premium-yva"));
        qd(F("video-masthead"));
        tq(this.b);
    };
    r.Jj = function () {
        bc(document.getElementById("premium-yva"), "premium-yva-unexpanded", "premium-yva-expanded");
    };
    r.Kj = function () {
        bc(document.getElementById("premium-yva"), "premium-yva-expanded", "premium-yva-unexpanded");
    };
    function tq(a) {
        of.getInstance().set("HIDDEN_MASTHEAD_ID", a);
        vf();
    }
    r.Bj = function () {
        U.hide("premium-yva");
        C(F("premium-yva"), "premium-yva-unexpanded");
    };
    r.Oj = function () {
        of.getInstance().set("HIDDEN_MASTHEAD_ID", p);
        vf();
        Lm("homepage_expand_masthead_ad", h, h);
        np(document.location.href);
    };
    function uq() {
        this.b = {};
    }
    y(uq, Ko);
    ca(uq);
    uq.prototype.Y = "shelfslider";
    uq.prototype.Vd = function (a) {
        a = Hf(a) ? H(Y(this, "next"), a) : H(Y(this, "prev"), a);
        return Kf(a) + a.offsetWidth;
    };
    uq.prototype.Wd = function (a) {
        a = Hf(a) ? H(Y(this, "prev"), a) : H(Y(this, "next"), a);
        return Kf(a);
    };
    var vq;
    function wq() {
        var a = zo();
        U.hide(H("flag-comment-step1", a));
        U.show(H("flag-comment-step2", a));
        U.hide(H("flag-comment-step3", a));
    }
    function xq() {
        var a = zo();
        var b = H("flag-comment-form", a);
        var c = H("flag-comment-block-user-input", a);
        var d = H("submit-flag-comment", a);
        var e = H("flag-comment-error-msg", a);
        U.hide(e);
        c.disabled = l;
        d.disabled = l;
        X("/comment_servlet", {
            format: "XML",
            method: "POST",
            M: {
                flag_comment: 1
            },
            K: kg(Sd(b)),
            C: function (b, c) {
                if (c && c.html_content) {
                    U.hide(H("flag-comment-step1", a));
                    U.hide(H("flag-comment-step2", a));
                    U.show(H("flag-comment-step3", a));
                    H("flag-comment-captcha-placeholder", a).innerHTML = c.html_content;
                } else {
                    uo.getInstance().hide();
                }
            },
            onError: function (a, b) {
                var m = b && b.error_message;
                if (m) {
                    var q = H("yt-alert-message", e);
                    xd(q, m);
                }
                U.show(e);
                c.disabled = p;
                d.disabled = p;
            }
        });
    }
    function yq(a) {
        var b = zo();
        var c = H("abuse-type-placeholder", b);
        a = Ed(a.currentTarget, "LABEL");
        xd(c, Cd(a));
        H("continue-flag-comment", b).disabled = p;
    }
    function zq(a, b) {
        var c = L("CONVERSION_CONFIG_DICT");
        if (c) {
            if (u(b)) {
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
                        var m;
                        for (m in f) {
                            k.push(encodeURIComponent(m) + "=" + encodeURIComponent(f[m]));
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
                    c = og(c.baseUrl, e);
                }
            }
            if (c) {
                Dm(c);
            }
        }
    }
    function Aq(a) {
        var b;
        switch (a) {
            case "PENDING":
                b = ze("COMMENT_PENDING");
                break;
            case "BLOCKED":
                b = ze("COMMENT_BLOCKED");
                break;
            case "EMAIL":
                b = ze("COMMENT_ERROR_EMAIL");
                break;
            case "INLINE_CAPTCHAFAIL":
                b = ze("COMMENT_CAPTCHAFAIL");
                break;
            case "SHOW_COUNTDOWN":
                b = ze("SHOW_COUNTDOWN");
                break;
            case "FAILED_MAINTENANCE":
                b = ze("COMMENT_FAILED_MAINTENANCE");
                break;
            case "FAILED_OWNER_LINKING":
                b = ze("COMMENT_OWNER_LINKING");
                break;
            case "FAILED_HASLINK":
                b = ze("FAILED_HASLINK");
                break;
            case "FAILED_HASTAGS":
                b = ze("FAILED_HASTAGS");
                break;
            case "FAILED_ASCIIART":
                b = ze("FAILED_ASCIIART");
                break;
            case "FAILED_TOOSHORT":
                b = ze("FAILED_TOOSHORT");
                break;
            case "FAILED_TOOLONG":
                b = ze("FAILED_TOOLONG");
                break;
            case "FAILED_BADPARENT":
                b = ze("FAILED_BADPARENT");
        }
        return b || n;
    }
    function Bq(a, b, c) {
        this.k = !!c;
        this.O = a;
        this.ig = F("all-comments");
        this.Ya = Oe("button", n, a);
        this.va = Oe("textarea", n, a);
        this.qb = n;
        this.vb = H("comments-remaining", this.O);
        this.j = parseInt(R(this.vb, "max-count"), 10);
        this.ob = H("comments-post-message", this.O);
        this.$d = H("yt-alert-content", this.ob);
        this.b = H("comments-threshold-countdown", this.O);
        this.i = [];
        this.g = [];
        this.e = n;
        Cq(this);
        Dq(this, this.va, "focus", this.ee);
        Dq(this, this.va, "blur", this.og);
        Dq(this, this.O, "submit", this.de);
        Dq(this, this.va, "change", this.fe);
        Dq(this, this.va, "keyup", this.fe);
        Dq(this, this.va, "keydown", this.pg);
        if (b) {
            this.ee();
        }
    }
    function Eq(a) {
        $e(a.i);
        a.i = [];
        z(a.g, function (a) {
            xe(a);
        });
        a.g = [];
        Fe(a.O, "initialized");
    }
    function Fq(a) {
        Gq(a);
        Hq(a);
        C(a.O, "has-focus");
        a.Ya.disabled = p;
        a.va.value = "";
        Cq(a);
        a.va.blur();
        a.e = n;
        Eq(a);
        W("comment-form-reset");
    }
    r = Bq.prototype;
    r.focus = function () {
        this.va.focus();
    };
    function Dq(a, b, c, d) {
        a.i.push(S(b, c, v(d, a)));
    }
    function Gq(a) {
        if (a.qb) {
            a.qb.innerHTML = "";
        }
    }
    function Cq(a) {
        var b = a.j - a.va.value.length;
        a.vb.innerHTML = Ae("CHARACTERS_REMAINING" in oe ? oe.CHARACTERS_REMAINING : {}, b);
        b = b < 0;
        cc(a.vb, "too-many", b);
        a.Ya.disabled = b;
    }
    function Iq(a, b) {
        var c = v(function () {
            if (b == 0) {
                xe(d);
                Hq(this);
            } else {
                b--;
                this.b.innerHTML = Ae("SECONDS_REMAINING" in oe ? oe.SECONDS_REMAINING : {}, b);
            }
        }, a);
        Jq(a);
        var d = ve(c, 1000);
        c();
        a.g.push(d);
    }
    function Jq(a) {
        U.hide(a.vb);
        U.show(a.b);
        a.Ya.disabled = l;
    }
    function Hq(a) {
        U.hide(a.b);
        U.hide(a.ob);
        U.show(a.vb);
        a.b.innerHTML = "";
        a.Ya.disabled = p;
    }
    r.fe = function () {
        if (!this.va.readOnly) {
            Cq(this);
        }
    };
    r.pg = function (a) {
        if (this.k) {
            switch (a.keyCode) {
                case 13:
                    this.de(a);
                    break;
                case 27:
                    Fq(this);
            }
        }
    };
    r.ee = function () {
        if (!D(this.O, "has-focus")) {
            U.hide(this.ob);
        }
        A(this.O, "has-focus");
        W("comments-focus", this.O);
    };
    r.og = function () {
        W("comments-blur", this.O);
    };
    r.de = function (a) {
        a.preventDefault();
        if (!this.Ya.disabled) {
            this.Ya.disabled = l;
            this.va.readOnly = l;
            a = kg(Sd(this.O));
            a.screen = ng({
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
            if (this.O.reply_parent_id.value) {
                b.reply = 1;
            }
            if (this.e) {
                b.tag = this.e;
            }
            var c = L("PLAYBACK_ID");
            if (c) {
                a.plid = c;
            }
            X(this.O.action, {
                format: "XML",
                method: "POST",
                M: b,
                K: a,
                Ba: function (a, b) {
                    var c = b.str_code;
                    switch (c) {
                        case "OK":
                            c = document.createElement("ul");
                            c.innerHTML = b.html_content;
                            c = sd(c);
                            if (this.O.reply_parent_id.value) {
                                var k = Ed(this.O, n, "comments-post-container");
                                var m = Ed(k, n, "comment");
                                qd(k);
                                bc(m, "replying", "has-child");
                                A(c, "child");
                                cc(
                                    c,
                                    "last",
                                    !(m.nextElementSibling != h ? m.nextElementSibling : td(m.nextSibling, l))
                                );
                                od(c, m);
                            } else {
                                pd(this.ig, c);
                                Fq(this);
                            }
                            Ep(c);
                            W("comment-submit-success");
                            if (b.show_feed_privacy_dialog == "True") {
                                W("SHOW-FEED-PRIVACY-COMMENT-DIALOG", L("VIDEO_ID"), b.time_created);
                            }
                            break;
                        case "PENDING":
                            Gq(this);
                            this.$d.innerHTML = ze("COMMENT_PENDING");
                            bc(this.ob, "yt-alert-error", "yt-alert-info");
                            U.show(this.ob);
                            break;
                        default:
                            Kq(this, c, b);
                    }
                    this.va.readOnly = p;
                },
                S: this
            });
            zq("comment");
        }
    };
    function Kq(a, b, c) {
        var d = Aq(b) || ze("COMMENT_ERROR");
        a.$d.innerHTML = d;
        bc(a.ob, "yt-alert-info", "yt-alert-error");
        U.show(a.ob);
        switch (b) {
            case "INLINE_CAPTCHA":
            case "INLINE_CAPTCHAFAIL":
                X("/comment_servlet?gimme_captcha=1", {
                    format: "XML",
                    method: "POST",
                    K: {
                        session_token: N("comment_servlet")
                    },
                    C: function (a, b) {
                        if (!this.qb) {
                            this.qb = document.createElement("div");
                            this.qb.className = "comment-captcha";
                            od(this.qb, this.va);
                        }
                        this.qb.innerHTML = b.html_content;
                        this.Ya.disabled = p;
                    },
                    S: a
                });
                break;
            case "SHOW_COUNTDOWN":
                Iq(a, parseInt(c.countdown_timer, 10) || 30);
                break;
            default:
                a.Ya.disabled = p;
                Gq(a);
        }
    }
    function Lq(a) {
        this.G = a;
        this.le = H("yt-uix-pager-show-more");
        this.e = !!L("ENABLE_LIVE_COMMENTS");
        this.i = [];
        if ((a = H("comments-pagination", this.G)) && R(a, "ajax-enabled")) {
            this.i.push(T(this.G, "click", v(this.g, this), "yt-uix-pager-button"));
        }
    }
    Lq.prototype.g = function (a) {
        a.preventDefault();
        if (!D(a.currentTarget, "yt-uix-button-toggled")) {
            U.hide(this.le);
            W("comments-page-changing");
            if (this.xc) {
                this.b(2);
            } else {
                Mq(this, v(this.b, this, 2));
            }
        }
    };
    Lq.prototype.b = function (a) {
        var b = F("comments-view");
        b.appendChild(this.xc);
        Ep(b);
        if ((b = F("comments-textarea"))) {
            b.disabled = p;
            b.id = "";
        }
        if ((b = H("comment-list", this.G))) {
            var c = H("live-comments-setting", this.G);
            W("comments-page-changed", b, c, a);
        }
        Mq(this);
    };
    function Mq(a, b) {
        var c = ad("li", "comment", h);
        var c = R(c[c.length - 1], "id");
        var d = a.xc ? p : l;
        U.show("comments-loading");
        Nq(a, c, function (a, c) {
            if (c.html_content) {
                U.hide("comments-loading");
                this.xc = document.createElement("div");
                this.xc.innerHTML = c.html_content;
                if (!d && ad("li", "comment", this.xc).length > 0) {
                    U.show(this.le);
                }
                if (b) {
                    b();
                }
            }
        });
    }
    function Nq(a, b, c) {
        X("/watch_ajax?action_get_comments=1", {
            format: "XML",
            M: {
                v: L("VIDEO_ID"),
                p: 1,
                commentthreshold: L("COMMENTS_THRESHHOLD"),
                commenttype: "everything",
                enable_live_comments: a.e ? "yes" : n,
                last_comment_id: b,
                page_size: L("COMMENTS_PAGE_SIZE"),
                source: L("COMMENT_SOURCE")
            },
            C: c,
            S: a
        });
    }
    function Oq(a, b, c) {
        a = Ed(a, "form");
        if (!Ge(a, "initialized")) {
            Q(a, "initialized", "true");
            vq = new Bq(a, !b, c);
            if (b) {
                vq.focus();
            }
        }
    }
    function Pq() {
        X("/comments_ajax", {
            method: "POST",
            M: {
                v: L("VIDEO_ID")
            },
            K: {
                session_token: N("comments_ajax")
            },
            C: function (a, b) {
                if (b) {
                    t("spf.process")(b);
                    Qq();
                    Ep(F("comments-view"));
                }
            }
        });
    }
    function Qq() {
        var a = F("comments-view");
        new Lq(F("watch-discussion"));
        Rq.push(T(a, "click", Sq, "comment-action"));
        if ((a = F("comments-textarea"))) {
            a.disabled = p;
            a.id = "";
        }
        if (L("COMMENT_OPEN_REPLY_BOX")) {
            a = G("comment", F("linked-comments-header"));
            Tq(a[a.length - 1]);
        }
    }
    function Sq(a) {
        a = a.currentTarget;
        var b = Ed(a, n, "comment");
        switch (R(a, "action")) {
            case "approve":
                Uq(b);
                break;
            case "block":
                if (confirm(ze("BLOCK_USER"))) {
                    Vq(b, l);
                    A(b, "blocked");
                }
                break;
            case "unblock":
                Vq(b, p);
                C(b, "blocked");
                break;
            case "flag-in-place":
                if (Wq(p)) {
                    var c = F("comment-flag-area");
                    a = R(b, "id");
                    var d = R(b, "author-id");
                    var e = Cd(H("author", b));
                    var b = H("comment-text", b).innerHTML;
                    var f = L("VIDEO_ID");
                    uo.getInstance().show(c);
                    c = zo();
                    H("flagged-comment-id", c).value = a;
                    H("flagged-comment-author-id", c).value = d;
                    H("flagged-comment-video-id", c).value = f;
                    xd(H("flagged-comment-author-name", c), e);
                    H("flagged-comment-text", c).appendChild(kd(b));
                    S(H("continue-flag-comment", c), "click", wq);
                    T(c, "click", xq, "submit-flag-comment");
                    T(c, "click", yq, "abuse-type-radio-input");
                }
                break;
            case "flag":
                Xq(b, "mark_comment_as_spam");
                break;
            case "flag-profile-pic":
                Xq(b, "flag_profile_pic");
                break;
            case "unflag":
                a = R(b, "id");
                X("/comment_servlet", {
                    format: "XML",
                    method: "POST",
                    K: {
                        unmark_comment_as_spam: a,
                        entity_id: L("VIDEO_ID"),
                        session_token: N("comment_servlet")
                    }
                });
                break;
            case "hide":
                A(b, "hidden");
                break;
            case "show":
                C(b, "hidden");
                break;
            case "remove":
                Yq(b);
                break;
            case "reply":
                Tq(b);
                break;
            case "realtime-reply":
                if (Wq(l)) {
                    if (!vq) {
                        a = H("comments-textarea", F("comments-view"));
                        Oq(a);
                    }
                    a = vq;
                    Fq(a);
                    a.focus();
                }
                break;
            case "vote-up":
                Zq(b, l);
                break;
            case "vote-down":
                Zq(b, p);
                break;
            case "show-parent":
                $q(b);
        }
    }
    function Wq(a) {
        if (L("COMMENTS_SIGNIN_URL")) {
            np(L("COMMENTS_SIGNIN_URL"));
            return p;
        } else if (a && L("COMMENTS_CHANNEL_CREATE_URL")) {
            np(L("COMMENTS_CHANNEL_CREATE_URL"));
            return p;
        } else if (!L("COMMENTS_YPC_CAN_POST_OR_REACT_TO_COMMENT")) {
            return p;
        } else {
            return l;
        }
    }
    function Uq(a) {
        var b = R(a, "id");
        var c = L("VIDEO_ID");
        C(a, "pending");
        X("/comment_servlet?field_approve_comment=1", {
            format: "XML",
            method: "POST",
            K: {
                comment_id: b,
                entity_id: c,
                session_token: N("comment_servlet")
            },
            onError: function () {
                A(a, "pending");
            }
        });
    }
    function Vq(a, b) {
        var c = {};
        c["action_" + (b ? "" : "un") + "block_commenter"] = 1;
        var d = R(a, "id");
        X("/link_ajax", {
            format: "XML",
            method: "POST",
            M: c,
            K: {
                session_token: N("link_ajax"),
                comment_id: d
            },
            C: function (a, b) {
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
    function Xq(a, b) {
        if (Wq(p)) {
            var c = R(a, "id");
            var d = L("VIDEO_ID");
            U.hide(a);
            A(a, "flagged");
            d = {
                entity_id: d
            };
            d[b] = c;
            X("/comment_servlet", {
                format: "XML",
                method: "POST",
                M: d,
                K: {
                    session_token: N("comment_servlet")
                },
                onError: function () {
                    U.show(a);
                    C(a, "flagged");
                }
            });
        }
    }
    function Yq(a) {
        var b = R(a, "id");
        var c = L("VIDEO_ID");
        U.hide(a);
        X("/comment_servlet?remove_comment=1", {
            format: "XML",
            method: "POST",
            K: {
                comment_id: b,
                entity_id: c,
                session_token: N("comment_servlet")
            },
            onError: function () {
                U.show(a);
            }
        });
    }
    function Tq(a) {
        if (Wq(l)) {
            if (D(a, "replying")) {
                if (D(a, "replying")) {
                    C(a, "replying");
                    a = H("comments-post-container", a);
                    qd(a);
                }
            } else {
                A(a, "replying");
                var b = H("comments-post", F("watch-discussion") || F("watch-discussion"));
                var b = Me(b);
                var c = document.createElement("div");
                c.className = "comments-post-container";
                a.appendChild(c);
                c.appendChild(b);
                b = new Bq(b);
                Fq(b);
                c = R(a, "id");
                b.O.reply_parent_id.value = c;
                if ((a = R(a, "tag"))) {
                    b.e = a;
                }
                b.focus();
            }
        }
    }
    function Zq(a, b) {
        if (Wq(p) && !R(a, "voted")) {
            var c = R(a, "id");
            var d = L("VIDEO_ID");
            var e = R(a, "score") || "0";
            var f = b ? 1 : -1;
            Q(a, "voted", f + "");
            if (b) {
                bc(a, "voted-down", "voted-up");
            } else {
                bc(a, "voted-up", "voted-down");
            }
            c = {
                a: f,
                id: c,
                video_id: d,
                old_vote: e
            };
            if ((d = R(a, "tag"))) {
                c.tag = d;
            }
            X("/comment_voting", {
                format: "XML",
                method: "POST",
                M: c,
                K: {
                    session_token: N("comment_voting")
                }
            });
        }
    }
    function $q(a) {
        var b = R(a, "id");
        var c = L("VIDEO_ID");
        C(a, "has-child");
        A(a, "child");
        var d = F("parent-comment-loading");
        if (d) {
            var e = Me(d);
            nd(e, a);
            U.show(e);
        }
        X("/comment_servlet?get_comment_parent=1", {
            format: "XML",
            method: "POST",
            K: {
                comment_id: b,
                entity_id: c,
                session_token: N("comment_servlet")
            },
            C: function (b, c) {
                var d = document.createElement("ul");
                d.innerHTML = c.html_content;
                d = sd(d);
                nd(d, a);
                qd(e);
                zp(d);
            },
            onError: function (b, c) {
                A(a, "has-child");
                C(a, "child");
                qd(e);
                if (c && c.error_message) {
                    window.alert(c.error_message);
                } else {
                    window.alert("Request failed, please try later.");
                }
            }
        });
    }
    var Rq = [];
    var ar;
    var br;
    var cr;
    var dr;
    var er;
    var fr;
    var gr;
    var hr = [];
    function ir() {
        var a = zo();
        var b = H("subscription-picker", a);
        var a = R(b, "collection-id");
        var c = G("subscription-list-item", b);
        var d = Fb(
            Eb(c, function (a) {
                return D(a, "selected") && !D(a, "saved");
            }),
            function (a) {
                return R(a, "channel-id");
            }
        );
        var c = Fb(
            Eb(c, function (a) {
                return !D(a, "selected") && D(a, "saved");
            }),
            function (a) {
                return R(a, "channel-id");
            }
        );
        var e = H("collection-name-input", b).value;
        jr(b);
        kr(b, l);
        e = {
            name: e,
            session_token: N("subscription_ajax")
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
        X(f, {
            method: "POST",
            K: e,
            C: function (a, c) {
                jr(b);
                uo.getInstance().hide();
                if (c.response && c.response.collection_url) {
                    np(c.response.collection_url);
                }
            },
            onError: lr(b)
        });
    }
    function mr() {
        var a = zo();
        var b = H("subscription-picker", a);
        var a = R(b, "collection-id");
        jr(b);
        kr(b, l);
        X("/subscription_ajax?action_remove_collection=1", {
            method: "POST",
            K: {
                collection_id: a,
                session_token: N("subscription_ajax")
            },
            C: function () {
                jr(b);
                uo.getInstance().hide();
                np("/");
            },
            onError: lr(b)
        });
    }
    function nr(a) {
        dc(a.currentTarget, "selected");
    }
    function or() {
        var a = zo();
        var a = H("subscription-picker", a);
        var b = H("subscription-search-input", a);
        pr(a, b && b.value);
    }
    function qr() {
        var a = zo();
        var a = H("subscription-picker", a);
        H("subscription-search-input", a).value = "";
        pr(a, "");
    }
    function pr(a, b) {
        var c = G("subscription-list-item", a);
        var d = RegExp(b, "i");
        z(c, function (a) {
            var c = R(a, "channel-name");
            U.ja(a, !b || d.test(c));
        });
        c = H("subscription-search-clear", a);
        U.setVisible(c, !!b);
    }
    function jr(a) {
        rr(a, "");
        sr(a, p);
        kr(a, p);
    }
    function sr(a, b) {
        var c = H("subscription-picker-loading", a);
        U.ja(c, b);
    }
    function kr(a, b) {
        var c = H("subscription-picker-saving", a);
        U.ja(c, b);
    }
    function rr(a, b) {
        var c = H("subscription-picker-errors", a);
        U.ja(c, b != "");
        if (b) {
            c.innerHTML = b;
        }
    }
    function lr(a) {
        return function (b, c) {
            jr(a);
            var d = c.errors;
            if (d && d.length > 0) {
                rr(a, d[0]);
            }
        };
    }
    var tr = [];
    var ur = "";
    function vr() {
        dn("addto-watch-later-button", "click", wr);
        dn("addto-watch-later-button-success", "click", xr);
        dn("addto-watch-later-button-sign-in", "click", yr);
        tr.push(T(F("shared-addto-watch-later-login"), "click", zr, "sign-in-link"));
    }
    function yr(a) {
        ur = R(a, "video-ids");
    }
    function zr(a) {
        var b = qg("/addto_ajax", {
            action_redirect_to_signin_with_add: 1,
            list_type: "WL",
            video_ids: ur,
            next_url: document.location
        });
        var c = document.createElement("form");
        c.action = b;
        c.method = "POST";
        b = document.createElement("input");
        b.type = "hidden";
        b.name = "session_token";
        b.value = N("addto_ajax_logged_out");
        c.appendChild(b);
        document.body.appendChild(c);
        c.submit();
        a.preventDefault();
    }
    function wr(a) {
        ac(a, "addto-watch-later-button", "addto-watch-later-button-loading");
        var b = R(a, "video-ids");
        X("/addto_ajax", {
            method: "POST",
            format: "XML",
            M: {
                action_add_to_watch_later_list: 1
            },
            K: {
                session_token: N("addto_ajax"),
                video_ids: b
            },
            C: function (c, d) {
                Ar(d.list_id, b, a);
            },
            onError: function (c, d) {
                if (d.return_code == 6) {
                    Ar(d.list_id, b, a);
                } else {
                    Br(a, d);
                }
            }
        });
    }
    function xr(a) {
        ac(a, "addto-watch-later-button-success", "addto-watch-later-button-loading");
        var b = R(a, "video-ids");
        X("/addto_ajax", {
            method: "POST",
            format: "XML",
            M: {
                action_delete_from_watch_later_list: 1
            },
            K: {
                session_token: N("addto_ajax"),
                video_ids: b
            },
            C: function () {
                ac(a, "addto-watch-later-button-loading", "addto-watch-later-button");
            },
            onError: function (b, d) {
                Br(a, d);
            }
        });
    }
    function Ar(a, b, c) {
        ac(c, "addto-watch-later-button-loading", "addto-watch-later-button-success");
        var d = ze("ADDTO_WATCH_LATER_ADDED");
        Uo(Ro.getInstance(), c, d);
        W("WATCH_LATER_UPDATED", a, b.split(","));
    }
    function Br(a, b) {
        ac(a, "addto-watch-later-button-loading", "addto-watch-later-button-error");
        var c = b.error_message || ze("ADDTO_WATCH_LATER_ERROR");
        Uo(Ro.getInstance(), a, c);
    }
    function Cr(a, b, c) {
        this.b = a;
        this.fa = b;
        X("/playlist_ajax", {
            M: {
                action_get_addto_panel: 1,
                video_id: this.fa
            },
            C: function (a, b) {
                Dr(this, b.html);
                c();
            },
            S: this
        });
    }
    r = Cr.prototype;
    r.dispose = function () {
        Er(this);
    };
    function Dr(a, b) {
        a.b.innerHTML = b;
        a.j = H("sort-playlists", a.b);
        a.e = H("playlist-items", a.b);
        a.H = H("added-to-message", a.b);
        a.B = H("added-to-message-title", a.b);
        a.Yf = H("note-added-message", a.b);
        a.Xf = H("note-added-message-title", a.b);
        a.i = H("create-playlist", a.b);
        if (a.i) {
            a.g = H("new-playlist-title", a.b);
            a.pa = H("create-new-playlist", a.b);
        }
        a.la = S(a.j, "change", v(a.Zf, a));
        a.ka = S(a.i, "submit", v(a.cg, a));
        a.k = T(a.b, "click", v(a.ag, a), "playlist-item-favorite");
        a.F = T(a.b, "click", v(a.bg, a), "playlist-item");
        a.Z = T(a.b, "click", v(a.eg, a), "save-note");
        a.N = T(a.b, "click", v(a.$f, a), "cancel-note");
        a.ia = S(a.g, "keyup", v(a.dg, a));
        Fr(a, a.j.value);
        Vn();
    }
    function Er(a) {
        $e(a.la);
        $e(a.ka);
        $e(a.k);
        $e(a.F);
        $e(a.Z);
        $e(a.N);
        $e(a.ia);
    }
    r.Zf = function (a) {
        a = a.currentTarget.value;
        Fr(this, a);
        X("/playlist_ajax?action_update_addto_sort_criteria=1", {
            M: {
                criteria: a
            }
        });
    };
    function Fr(a, b) {
        var c = {
            created: a.Nh,
            privacy: a.Oh,
            "a-z": a.Se,
            "z-a": a.Ph
        }[b];
        if (c) {
            var d = Rb(G("playlist-item", a.e));
            var e = H("playlist-item-favorite", a.e);
            d.push(e);
            Gr(a, d.sort(v(c, a)));
        }
    }
    function Gr(a, b) {
        var c = document.createDocumentFragment();
        z(b, function (a) {
            c.appendChild(a);
        });
        md(a.e);
        ld(a.e, c);
    }
    r.Oh = function (a, b) {
        var c = R(a, "is-private") || "";
        var d = R(b, "is-private") || "";
        return lb(c, d);
    };
    r.Nh = function (a, b) {
        function c(a) {
            if (Ge(a, "time-created")) {
                a = R(a, "time-created");
                return parseInt(a, 10);
            } else {
                return new Date().getTime() / 1000;
            }
        }
        return c(b) - c(a);
    };
    r.Se = function (a, b) {
        var c = R(a, "title") || "";
        var d = R(b, "title") || "";
        return lb(c, d);
    };
    r.Ph = function (a, b) {
        return this.Se(b, a);
    };
    r.cg = function (a) {
        a.preventDefault();
        a = H("create-playlist", this.b);
        if (!kb(this.g.value)) {
            Hr(this, a);
        }
    };
    function Hr(a, b) {
        A(b, "loading");
        rh(b, {
            S: a,
            C: function (a, d) {
                C(b, "loading");
                if (d.html) {
                    Er(this);
                    Dr(this, d.html);
                    if (d.show_feed_privacy_dialog) {
                        W("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", d.video_id, d.playlist_id);
                    }
                } else if (d.errors) {
                    Ir(this, d.errors[0]);
                }
            }
        });
    }
    function Ir(a, b) {
        var c = H("added-to-error-message", a.b);
        H("yt-alert-content", c).innerHTML = b;
        U.show(c);
    }
    r.ag = function (a) {
        a.stopPropagation();
        Jr(this, a.currentTarget);
    };
    function Jr(a, b) {
        A(b, "loading");
        X("/addto_ajax", {
            method: "POST",
            format: "XML",
            M: {
                action_add_to_favorites: 1
            },
            K: {
                video_ids: a.fa,
                session_token: N("addto_ajax"),
                plid: L("PLAYBACK_ID")
            },
            S: a,
            C: function (a, d) {
                C(b, "loading");
                Kr(this, b);
                Lr(b);
                if (d.show_feed_privacy_dialog == "True") {
                    W("SHOW-FEED-PRIVACY-FAVORITE-DIALOG", this.fa);
                }
            },
            onError: v(a.mf, a, b)
        });
    }
    r.mf = function (a, b, c) {
        C(a, "loading");
        Ir(this, c.error_message);
    };
    r.bg = function (a) {
        var b = a.currentTarget;
        if (!D(b, "selected")) {
            a.stopPropagation();
            Mr(this);
            Nr(this, b);
        }
    };
    function Nr(a, b) {
        var c = R(b, "playlist-id");
        var d = F("playlist-addto-top-checkbox").checked ? "True" : "False";
        A(b, "loading");
        X("/addto_ajax", {
            method: "POST",
            format: "XML",
            M: {
                action_add_to_playlist: 1
            },
            K: {
                playlist_id: c,
                video_ids: a.fa,
                session_token: N("addto_ajax"),
                plid: L("PLAYBACK_ID"),
                add_to_top: d
            },
            S: a,
            C: function (a, d) {
                this.Je = d.setvideo_id;
                C(b, "loading");
                if (d.show_private_video_warning == "True") {
                    var k = H("private-video-warning", H("watch-playlist-drawer"));
                    if (k) {
                        U.show(k);
                    }
                }
                A(b, "selected");
                Kr(this, b);
                Lr(b);
                if (d.show_feed_privacy_dialog == "True") {
                    W("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", this.fa, c);
                }
            },
            onError: v(a.mf, a, b)
        });
    }
    function Lr(a) {
        a = H("playlist-video-count", a);
        a.innerHTML = parseInt(a.innerHTML, 10) + 1;
    }
    r.eg = function (a) {
        a.preventDefault();
        a = J(a.currentTarget, "playlist-note-form");
        Or(this, a);
    };
    r.$f = function () {
        Mr(this);
    };
    function Or(a, b) {
        A(b, "loading");
        rh(b, {
            K: {
                session_token: N("playlist_bar_ajax"),
                setvideo_id: a.Je
            },
            S: a,
            C: function () {
                Mr(this);
                C(b, "loading");
                var a = H("playlist-name", b);
                this.Xf.innerHTML = a.value;
                a = this.Yf;
                if (this.yc) {
                    U.hide(this.yc);
                }
                this.yc = a;
                U.show(a);
            },
            onError: function (a, d) {
                C(b, "loading");
                Ir(this, d.errors[0]);
            }
        });
    }
    function Mr(a) {
        var b = H("selected", a.b);
        if (b) {
            C(b, "selected");
            a.Je = n;
        }
    }
    function Kr(a, b) {
        a.B.innerHTML = R(b, "title");
        var c = a.H;
        if (a.yc) {
            U.hide(a.yc);
        }
        a.yc = c;
        U.show(c);
        W("PLAYLIST_UPDATED");
    }
    r.dg = function () {
        this.pa.disabled = kb(this.g.value);
    };
    var Pr;
    var Qr = [];
    function Rr(a) {
        if (F("guide-subscriptions-promo")) {
            W("replace-no-subs-promo");
        } else {
            var b = document.createElement("ul");
            b.innerHTML = a;
            a = Rb(rd(b));
            z(a, function (a) {
                A(a, "guide-notification-new");
                var b = H("guide-item", a);
                var e = R(b, "channel-id");
                if (e && Sr(e) == n) {
                    pd(dr, a);
                    Tr();
                    Ur(a, p, function () {
                        C(a, "guide-notification-new");
                        if (e == L("CHANNEL_ID")) {
                            A(b, "guide-item-selected");
                        }
                    });
                    Vr(F("collapsed-guide-sub-notification"), a);
                }
            });
        }
        a = b = n;
    }
    function Wr(a) {
        if ((a = Sr(a))) {
            if (Xc && (!E || !Qc("9") || Qc("10") || !s.SVGElement || !(a instanceof s.SVGElement))) {
                a = a.parentElement;
            } else {
                a = a.parentNode;
                a = ja(a) && a.nodeType == 1 ? a : n;
            }
            qd(a);
        }
        Tr();
        if ((a = F("collapsed-guide-sub-notification"))) {
            C(a, "guide-notification");
        }
    }
    function Xr() {
        var a = F("watch-later-guide-item");
        // backtube: the guide doesn't have this item.
        if (!a) {
            return;
        }
        Ur(a, l);
        Vr(F("collapsed-guide-watch-later-notification"), a);
    }
    function Yr() {
        var a = F("playlists-guide-item");
        // backtube: the guide doesn't have this item.
        if (!a) {
            return;
        }
        Ur(a, l);
        Vr(F("collapsed-guide-playlist-notification"), a);
    }
    function Ur(a, b, c) {
        W("guide-show-notification");
        A(a, "guide-notification");
        var d = H("guide-item", a);
        if (b) {
            var e = R(a, "notification-text") || Cd(d);
            var f = d.innerHTML;
            md(d);
            xd(d, e);
        }
        var k = gd("span", {
            className: "guide-notification-icon"
        });
        d.appendChild(k);
        P(function () {
            A(a, "guide-notification-enabled");
        }, 0);
        P(function () {
            C(a, "guide-notification-enabled");
            if (b) {
                d.innerHTML = f;
            } else {
                qd(k);
            }
            P(function () {
                C(a, "guide-notification");
            }, qp(d));
            if (c) {
                c();
            }
        }, 3000);
    }
    function Vr(a, b) {
        var c = F("guide-main");
        var d = D(c, "collapsed");
        if (!Pr) {
            Pr = H("guide-notifications-collapsed", c);
        }
        if (d && Pr) {
            Zr.push(b);
            A(Pr, "guide-notification");
            if (!D(a, "guide-notification")) {
                d = qd(a);
                pd(Pr, d);
                A(a, "guide-notification-new");
            }
            var e = H("guide-module-toggle-icon", c);
            A(a, "guide-notification");
            A(e, "guide-notification");
            P(function () {
                A(a, "guide-notification-enabled");
                A(e, "guide-notification-enabled");
                P(function () {
                    C(a, "guide-notification-new");
                }, qp(a));
            }, 0);
            P(function () {
                C(a, "guide-notification-enabled");
                C(e, "guide-notification");
                C(e, "guide-notification-enabled");
            }, 3000);
        }
    }
    function $r() {
        z(Zr, function (a) {
            A(a, "guide-notification");
            P(function () {
                A(a, "guide-notification-delayed");
            }, 0);
            P(function () {
                C(a, "guide-notification-delayed");
                var b = H("guide-item", a);
                P(function () {
                    C(a, "guide-notification");
                }, qp(b));
            }, 3000);
        });
        Zr = [];
    }
    function as() {
        if (Pr) {
            C(Pr, "guide-notification");
            var a = G("collapsed-guide-notification", Pr);
            z(a, function (a) {
                C(a.parentNode, "guide-notification");
            });
        }
    }
    var Zr = [];
    function bs(a) {
        a = a.width < 1166;
        var b = !cr;
        if (b && D(document.body, "site-left-aligned")) {
            b = a;
        }
        if ((b && D(document.body, "sidebar-expanded")) || (!b && D(document.body, "sidebar-collapsed"))) {
            if (b) {
                bc(document.body, "sidebar-expanded", "sidebar-collapsed");
            } else {
                bc(document.body, "sidebar-collapsed", "sidebar-expanded");
            }
            a = ng({
                expanded: !b,
                "page-class": ar.className
            });
            Lm("sidebar-toggled", a, h);
        }
    }
    var cs = [];
    var ds = [];
    var es = p;
    var fs = "";
    var gs = p;
    function hs() {
        X("/guide_ajax", {
            method: "POST",
            K: {
                session_token: N("guide_ajax")
            },
            C: function (a, b) {
                if (b) {
                    t("spf.process")(b);
                    is();
                }
            }
        });
    }
    function is() {
        ar = F("page");
        br = F("guide");
        dr = F("guide-channels");
        fr = F("guide-container");
        gr = H("guide-view-all", br);
        if (br) {
            cr = D(document.body, "guide-collapsed");
            dr = F("guide-channels");
            hr.push(T(n, "click", ir, "collection-save-button"));
            hr.push(T(n, "click", mr, "collection-delete-button"));
            hr.push(T(n, "click", nr, "subscription-list-item"));
            hr.push(T(n, "keyup", or, "subscription-search-input"));
            hr.push(T(n, "click", qr, "subscription-search-clear"));
            Qr.push(V("guide-add-subscription", Rr));
            Qr.push(V("subscription-unsubscribe-success", Wr));
            Qr.push(V("WATCH_LATER_UPDATED", Xr));
            Qr.push(V("player-watchlater", Xr));
            Qr.push(V("PLAYLIST_UPDATED", Yr));
            cs.push(T(br, "keyup", js, "guide-quick-filter"));
            cs.push(T(br, "click", ks, "guide-quick-filter-clear"));
            cs.push(T(br, "click", ls, "guide-sort-choice"));
            cs.push(T(fr, "click", ms, "guide-module-toggle"));
            var a = G("guide-channels-list");
            if (!cr) {
                z(a, function (a) {
                    Ep(a);
                });
            }
            a = dd(h || window);
            ns(a);
            ds.push(V("page-resize", ns));
            ds.push(V("replace-no-subs-promo", os));
            ds.push(V("show-subscriptions-promo", ps));
            ds.push(V("update-guide-subs-and-footer", qs));
            if (D(ar, "watch")) {
                bs(a);
                ds.push(V("page-resize", bs));
                ds.push(V("guide-show-notification", rs));
            }
        }
    }
    function ss(a) {
        if ((cr = a)) {
            bc(document.body, "guide-expanded", "guide-collapsed");
        } else {
            bc(document.body, "guide-collapsed", "guide-expanded");
        }
        if (D(ar, "watch") && (bs(dd(window)), !a && (a = F("watch-context-item-list")))) {
            var b = R(a, "context-playing");
            if ((b = parseInt(b, 10))) {
                var c = Bo.getInstance();
                if (a && !isNaN(b) && !(b < 0)) {
                    c = G(Y(c, "scroll-unit"), a);
                    if (!(c.length <= 0)) {
                        if (b >= c.length) {
                            b = c.length - 1;
                        }
                        var d;
                        if (c.length) {
                            d = c[0];
                            var e = d.offsetHeight;
                            if (c.length > 1) {
                                e = c[1].offsetTop - d.offsetTop;
                            }
                            d = e;
                        } else {
                            d = 0;
                        }
                        var e = a.offsetHeight;
                        var f = Math.max(Math.floor(a.scrollTop / d), 0);
                        if (b > f - 1) {
                            d = Math.floor(e / d);
                            e = c.length;
                            if (b + d > e) {
                                b = e - d + 1;
                            }
                        }
                        if (b < 0) {
                            b = 0;
                        }
                        b = c[b].offsetTop;
                        if (a && !isNaN(b)) {
                            if (b < 0) {
                                b = 0;
                            }
                            a.scrollTop = b;
                            Q(a, "scroller-offset", b + "");
                        }
                    }
                }
            }
        }
    }
    function js() {
        var a = H("guide-quick-filter", br);
        var b = H("guide-quick-filter-clear", br);
        if (fs != a.value) {
            fs = a.value;
            U.ja(b, a.value.length > 0);
            if (gr && !es) {
                ts();
            } else {
                us(a, 100);
            }
        }
    }
    function ks() {
        var a = H("guide-quick-filter", br);
        var b = H("guide-quick-filter-clear", br);
        a.value = "";
        U.hide(b);
        us(a, 100);
    }
    function us(a, b) {
        var c = a.value;
        var d = RegExp(c, "i");
        var e = F("guide-channels");
        var f = G("display-name", e);
        var k = p;
        if (c) {
            var m = Pf(dr).height;
            dr.style.height = m + "px";
        } else {
            dr.style.height = "auto";
        }
        var q = 0;
        z(f, function (a) {
            var e = J(a, "guide-item").getAttribute("title");
            var f = d.test(e);
            U.ja(Ed(a, "li", "guide-channel"), f);
            if (f) {
                k = l;
                q++;
            }
            md(a);
            if (f && !kb(c)) {
                var f = e.search(d);
                var m = d.exec(e)[0];
                if (f > 0) {
                    var $ = gd("span", "", e.substring(0, f));
                    a.appendChild($);
                }
                $ = gd("span", "filter-match", m);
                a.appendChild($);
                if (f + m.length < e.length) {
                    e = gd("span", "", e.substring(f + m.length));
                    a.appendChild(e);
                }
            } else {
                xd(a, e);
            }
            if (b && q > b) {
                U.ja(Ed(a, "li", "guide-channel"), p);
            }
        });
        cc(e, "filter-has-matches", k);
        if (c && !er) {
            Lm("guide-filter", h, h);
            er = l;
        }
    }
    function ls(a) {
        var b = H("guide-sort-button");
        var c = R(b, "guide-sort") || "";
        var d = R(a.currentTarget, "guide-sort") || "";
        if (c != d) {
            es = p;
            Q(b, "guide-sort", d);
            X("/guide_channels_ajax?action_set_guide_sort=1", {
                method: "POST",
                M: {
                    sort: d
                },
                K: {
                    session_token: N("guide_channels_ajax")
                },
                format: "JSON",
                C: function (a, b) {
                    vs(b);
                    var c = G("guide-sort-choice");
                    z(c, function (a) {
                        var b = R(a, "guide-sort");
                        qn.getInstance();
                        a = a.parentNode;
                        var b = d == b;
                        var c = Oe("span", "yt-uix-button-icon-wrapper", a);
                        if (!c && b) {
                            var e = gd("span", {
                                "class": "yt-uix-button-icon-wrapper"
                            });
                            var f = gd("div", {
                                "class": "yt-uix-button-icon-dropdown-checked"
                            });
                            e.appendChild(f);
                            pd(a, e);
                        }
                        U.setVisible(c, b);
                    });
                }
            });
        }
    }
    function ws() {
        es = p;
    }
    function vs(a) {
        F("guide-subscriptions-container").innerHTML = a.channels;
        Tr();
        a = G("yt-uix-tooltip-tip-visible");
        z(a, function (a) {
            C(a, "yt-uix-tooltip-tip-visible");
        });
        C(fr, "filter-loading");
        if ((a = H("guide-quick-filter", br))) {
            us(a, n);
        }
    }
    function ts() {
        var a = H("guide-sort-button");
        var a = R(a, "guide-sort") || "";
        A(fr, "filter-loading");
        es = l;
        X("/guide_channels_ajax?action_load_all_subscriptions=1", {
            method: "POST",
            M: {
                sort: a
            },
            K: {
                session_token: N("guide_channels_ajax")
            },
            format: "JSON",
            C: function (a, c) {
                vs(c);
                P(ws, 120000);
            },
            onError: function () {
                es = p;
            }
        });
    }
    function Tr() {
        dr = F("guide-channels");
        G("guide-section", fr);
        if (!cr) {
            Ep(dr);
        }
    }
    function Sr(a) {
        var b = G("guide-item", br);
        return Ib(b, function (b) {
            return R(b, "channel-id") == a;
        });
    }
    function ms(a) {
        var b = J(a.currentTarget, "guide-module");
        if (R(b, "pending-click") == "true") {
            a.preventDefault();
        } else {
            Q(b, "pending-click", "true");
            P(function () {
                Fe(b, "pending-click");
            }, 500);
            if (D(b, "collapsed")) {
                a.preventDefault();
                a = xs(b);
                ys(b.id, !a, p);
                $r();
            } else if (J(a.target, "guide-module-toggle-icon")) {
                a = xs(b);
                ys(b.id, !a, p);
            }
        }
    }
    function ys(a, b, c, d) {
        b = {
            "module-id": a,
            expanded: b,
            auto: c,
            "page-class": ar.className,
            notification: d || p
        };
        if (a == "watch-context-container" && (a = R(F("watch-context-container"), "context-type"))) {
            b["context-type"] = a;
        }
        a = ng(b);
        Lm("guide-toggled", a, h);
    }
    function xs(a) {
        var b = H("guide-module-content", a);
        var c = dc(a, "collapsed");
        var d = qp(b);
        if (a == F("guide-main")) {
            H("guide-module-toggle-label", a);
            as();
        }
        if (c) {
            Of(b, 0);
            P(function () {
                U.hide(b);
                Of(b, "auto");
            }, d);
        } else {
            d = Pf(b).height;
            Of(b, 0);
            U.setProperty(b, "display", "block");
            Of(b, d);
            Ep(a);
        }
        a = G("guide-module", fr);
        a = Hb(a, function (a) {
            return D(a, "collapsed");
        });
        ss(a);
        return c;
    }
    function ps(a) {
        var b = F("guide-main");
        var c = 0;
        if (D(b, "collapsed")) {
            xs(b);
            c = qp(H("guide-module-content", b));
        }
        P(function () {
            var b = F("guide-subscriptions-section");
            var c = kd(a);
            ld(b, c);
            A(b, "yt-uix-clickcard");
            Q(b, "orientation", "vertical");
            Q(b, "position", "topright");
            Q(b, "force-position", "true");
            Q(b, "click-outside-persists", "true");
            Q(b, "card-class", "guide-subscriptions-promo");
            Hn.getInstance().show(b);
        }, c);
    }
    function ns(a) {
        return (gs = a = a.width >= 1166);
    }
    function os() {
        X("/guide_channels_ajax?action_load_subs_and_footer=1", {
            format: "JSON",
            C: function (a, b) {
                qs(b.channels);
            }
        });
    }
    function qs(a) {
        qd(F("guide-subscriptions-promo"));
        F("guide-subs-footer-container").innerHTML = a;
        Tr();
    }
    function rs() {
        var a = F("guide-main");
        if (D(a, "collapsed") && gs) {
            var b = xs(a);
            ys(a.id, !b, l, l);
        }
    }
    var zs = p;
    var As = p;
    function Bs(a, b, c) {
        Cs({
            na: a,
            Ee: "WL",
            Fd: b,
            C: c,
            onError: h,
            S: h
        });
    }
    function Cs(a) {
        var b = {
            video_ids: a.na,
            playlist_id: a.Ug || "",
            new_playlist_name: a.Ge || "",
            session_token: N("addto_ajax")
        };
        var c = L("PLAYBACK_ID");
        if (c) {
            b.plid = c;
        }
        c = {};
        if (a.Fe) {
            c["private"] = a.Fe; // backtube: IE8 rejects .private
        }
        if (a.Fd) {
            c.feature = a.Fd;
        }
        var d = "";
        switch (a.Ee) {
            case "PL":
                d = a.Ge ? "action_add_to_new_playlist" : "action_add_to_playlist";
                break;
            case "FL":
                d = "action_add_to_favorites";
                break;
            case "WL":
                d = "action_add_to_watch_later_list";
        }
        c[d] = 1;
        X("/addto_ajax", {
            Qc: l,
            format: "XML",
            method: "POST",
            M: c,
            K: b,
            S: a.S,
            onError: a.onError,
            C: a.C
        });
    }
    function Ds(a, b, c, d, e) {
        this.G = a;
        this.td = p;
        a = ag() + "/share_ajax";
        c = {
            action_get_email: 1,
            video_id: c,
            list: d
        };
        if (e) {
            c.new_share = 1;
        }
        X(a, {
            format: "JSON",
            M: c,
            C: function (a, c) {
                this.G.innerHTML = c.email_html;
                this.Cb();
                this.focus();
                var d = c.sharing_binary_url;
                if (d) {
                    Es(this, d, c.contacts, b);
                }
            },
            S: this
        });
    }
    r = Ds.prototype;
    r.Cb = function () {
        this.O = this.G.getElementsByTagName("form")[0];
        S(this.O, "submit", v(this.tg, this));
        H("share-email-send", this.O);
        this.rd = H("share-email-success", this.G);
        this.i = H("share-email-remail", this.rd);
        S(
            this.i,
            "click",
            v(function () {
                Fs(this);
                this.focus();
            }, this)
        );
        this.e = H("share-email-recipients", this.G);
        this.b = H("share-email-note", this.G);
        this.g = H("share-email-preview-note", this.G);
        S(this.b, "keyup", v(this.sg, this));
    };
    function Es(a, b, c, d) {
        Eh(
            b,
            v(function () {
                var a = t("yt.sharing.ContactTools");
                if (a) {
                    a.createContactTools(this.e, n, c, d);
                }
            }, a)
        );
    }
    r.ub = function () {
        if (this.O) {
            if (this.td) {
                Fs(this);
            }
            this.focus();
        }
    };
    r.focus = function () {
        this.e.focus();
    };
    function Fs(a) {
        a.td = p;
        a.e.value = "";
        a.b.value = "";
        a.g.innerHTML = "";
        U.hide(a.rd);
        U.show(a.O);
    }
    r.sg = function () {
        var a = this.b.value;
        var a = a.substring(0, 300);
        var a = ob(a);
        var a = a.replace(/\n/g, "<br>");
        this.g.innerHTML = a;
    };
    r.tg = function (a) {
        a.preventDefault();
        var b = ad("button", n, this.O)[0];
        b.disabled = l;
        var c = H("share-email-captcha", this.G);
        var d = H("share-email-error", this.G);
        var e = H("yt-alert-content", d);
        a = ag() + bg(this.O.action);
        X(a, {
            format: "JSON",
            method: "POST",
            lc: Sd(this.O),
            C: function () {
                this.td = l;
                U.show(this.rd);
                U.hide(this.O);
                U.hide(d);
                U.hide(c);
            },
            onError: function (a, b) {
                if (b.captcha_html) {
                    c.innerHTML = b.captcha_html;
                    U.show(c);
                }
                if (b.errors) {
                    e.innerHTML = b.errors.join("<br>");
                    U.show(d);
                }
            },
            Ba: function () {
                b.disabled = p;
            },
            S: this
        });
    };
    function Gs(a, b, c, d) {
        this.G = a;
        this.mc = d || p;
        a = ag() + "/share_ajax";
        b = {
            action_get_embed: 1,
            video_id: b,
            list: c
        };
        if (this.mc) {
            b.new_share = 1;
        }
        X(a, {
            format: "JSON",
            M: b,
            C: function (a, b) {
                this.G.innerHTML = b.embed_html;
                this.Pg = b.legacy_url;
                this.Og = b.legacy_code;
                this.Ab = b.iframe_url;
                this.Ng = b.iframe_code;
                this.Nd = b.alternate_embed_urls;
                this.Cb();
                var c = of.getInstance();
                if (this.zb) {
                    this.zb.checked = !tf(0, wf.jf);
                }
                this.Sc.checked = tf(0, wf.hf);
                if (this.yb) {
                    this.yb.checked = tf(0, wf.kf);
                }
                c = c.get("ems");
                t: if (this.mc) {
                    if (c == "custom") {
                        U.show(F("share-embed-customize"));
                    }
                    for (var d = 0; d < this.rb.length; d++) {
                        var q = this.rb[d];
                        if (q.value == c) {
                            q.selected = l;
                            Tn.getInstance().ib(this.Za);
                            break t;
                        }
                    }
                    this.rb[0].selected = l;
                    Tn.getInstance().ib(this.Za);
                } else {
                    (c in this.Ka ? this.Ka[c] : ic(this.Ka)).select();
                }
                Hs(this);
                this.ub();
            },
            S: this
        });
    }
    r = Gs.prototype;
    r.Nb = 0;
    r.ic = 0;
    r.Cb = function () {
        this.b = H("share-embed-code", this.G);
        S(this.b, "click", v(this.oh, this));
        if (this.mc) {
            Is(this);
            S(F("embed-with-playlist"), "click", v(this.H, this));
            S(F("embed-with-playlist-current"), "click", v(this.F, this));
            S(F("embed-with-playlist-first"), "click", v(this.B, this));
        } else {
            Js(this);
        }
        Ks(this);
    };
    function Js(a) {
        var b = H("share-embed-size-list", a.G);
        var c = G("share-embed-size-radio", b);
        a.Ka = {};
        z(
            c,
            function (a) {
                if (!D(a, "share-embed-size-radio-custom")) {
                    a = new Ls(a);
                    this.Ka[a.name] = a;
                }
            },
            a
        );
        var c = ic(a.Ka).width / ic(a.Ka).height;
        var d = H("share-embed-size-radio-custom", b);
        var c = new Ms(d, c);
        a.Ka[c.name] = c;
        a.k = c;
        T(b, "click", v(a.ki, a), "share-embed-size");
        b = H("share-embed-customize", b);
        S(b, "keyup", v(a.li, a));
    }
    function Is(a) {
        a.Za = F("embed-layout-options");
        a.rb = ad("option", n, a.Za);
        var b = parseInt(R(a.rb[0], "width"), 10);
        var c = parseInt(R(a.rb[0], "height"), 10);
        a.g = b / c;
        S(
            a.Za,
            "change",
            v(function () {
                var a = this.Za.options[Math.max(this.Za.selectedIndex, 0)];
                var a = !a ? n : a.value || a.text;
                of.getInstance().set("ems", a);
                vf();
                Hs(this);
                var b = F("share-embed-customize");
                if (a == "custom") {
                    U.show(b);
                } else {
                    U.hide(b);
                    this.focus();
                }
            }, a)
        );
        b = F("share-embed-customize");
        a.i = H("share-embed-size-custom-width", b);
        a.e = H("share-embed-size-custom-height", b);
        S(a.i, "keyup", v(a.wh, a));
        S(a.e, "keyup", v(a.vh, a));
    }
    r.wh = function () {
        this.Nb = parseInt(this.i.value, 10);
        this.ic = Math.round(this.Nb / this.g) || 0;
        this.e.value = this.ic + "";
        Hs(this);
    };
    r.vh = function () {
        this.ic = parseInt(this.e.value, 10);
        this.Nb = Math.round(this.ic * this.g) || 0;
        this.Nb.value = this.Nb + "";
        Hs(this);
    };
    function Ks(a) {
        var b = {};
        var c = G("share-embed-option", a.G);
        z(c, function (a) {
            b[a.name] = a;
        });
        a.zb = b["show-related"];
        if (a.zb) {
            S(a.zb, "click", v(a.hi, a));
        }
        a.Sc = b["delayed-cookies"];
        S(a.Sc, "click", v(a.gi, a));
        a.j = b["use-https"];
        S(a.j, "click", v(a.ji, a));
        a.yb = b["use-flash-code"] || n;
        if (a.yb) {
            S(a.yb, "click", v(a.ii, a));
        }
        a.backtubeVersion = b["embed-version"]; // backtube: the "Player version" menu
        S(a.backtubeVersion, "change", v(Hs, n, a));
    }
    r.ub = function () {
        this.focus();
    };
    r.focus = function () {
        if (this.b) {
            this.b.focus();
            this.b.select();
        }
    };
    function Hs(a) {
        var b = a.Ng;
        var c = a.Ab;
        if (a.yb && a.yb.checked) {
            b = a.Og;
            c = a.Pg;
        }
        if (a.Sc.checked) {
            c = c.replace("youtube.com", "youtube-nocookie.com");
        }
        if (a.j.checked) {
            c = c.split("//");
            c[0] = "https:";
            c = c.join("//");
        }
        var d = {};
        if (a.zb && !a.zb.checked) {
            d.rel = 0;
        }
        if (a.backtubeVersion) { // backtube
            d.version = a.backtubeVersion.value;
        }
        c = qg(c, d);
        if (a.mc) {
            var e = a.Za.options[Math.max(a.Za.selectedIndex, 0)];
            if (e) {
                if (e.value == "custom") {
                    d = {
                        width: a.Nb,
                        height: a.ic
                    };
                } else {
                    d = parseInt(R(e, "width"), 10);
                    e = parseInt(R(e, "height"), 10);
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
            d = Ns(a);
        }
        if (!d.width || d.width < 200) {
            if (a.mc) {
                d = parseInt(R(a.rb[0], "width"), 10);
                e = parseInt(R(a.rb[0], "height"), 10);
                d = {
                    width: d,
                    height: e
                };
            } else {
                d = ic(a.Ka);
            }
        }
        b = b.replace(/__url__/g, ob(c));
        b = b.replace(/__width__/g, d.width + "");
        b = b.replace(/__height__/g, d.height + "");
        b = ob(b);
        if (b != a.b.innerHTML) {
            a.b.innerHTML = b;
        }
    }
    function Ns(a) {
        a = mc(a.Ka, function (a) {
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
    r.hi = function () {
        var a = this.zb.checked;
        of.getInstance();
        uf(wf.jf, !a);
        vf();
        Hs(this);
    };
    r.gi = function () {
        var a = this.Sc.checked;
        of.getInstance();
        uf(wf.hf, a);
        vf();
        Hs(this);
    };
    r.ji = function () {
        Hs(this);
    };
    r.ii = function () {
        var a = this.yb.checked;
        of.getInstance();
        uf(wf.kf, a);
        vf();
        Hs(this);
    };
    r.oh = function () {
        this.focus();
    };
    r.ki = function (a) {
        a = H("share-embed-size-radio", a.currentTarget);
        a = this.Ka[a.value];
        a.select();
        of.getInstance().set("ems", a.name);
        vf();
        Hs(this);
        if (a != this.k) {
            this.focus();
        }
    };
    r.li = function () {
        Hs(this);
    };
    function Ls(a) {
        this.name = a.value;
        this.b = a;
        this.width = parseInt(R(this.b, "width"), 10);
        this.height = parseInt(R(this.b, "height"), 10);
    }
    Ls.prototype.select = function () {
        this.b.checked = l;
        var a = Ed(this.b, "li");
        var b = Ed(a, "ul");
        var b = ad("li", "selected", b);
        z(b, function (a) {
            C(a, "selected");
        });
        A(a, "selected");
    };
    function Ms(a, b) {
        Ls.call(this, a);
        this.i = b;
        var c = Ed(a, "li");
        this.g = H("share-embed-size-custom-width", c);
        this.e = H("share-embed-size-custom-height", c);
        S(this.g, "keyup", v(this.k, this));
        S(this.e, "keyup", v(this.j, this));
    }
    y(Ms, Ls);
    Ms.prototype.k = function () {
        this.width = parseInt(this.g.value, 10);
        this.height = Math.round(this.width / this.i) || 0;
        this.e.value = this.height + "";
    };
    Ms.prototype.j = function () {
        this.height = parseInt(this.e.value, 10);
        this.width = Math.round(this.height * this.i) || 0;
        this.g.value = this.width + "";
    };
    Gs.prototype.H = function (a) {
        if (a.target.checked) {
            a = Ed(F("embed-with-playlist-first"), "li");
            a = D(a, "yt-uix-button-menu-item-selected") ? "first" : "default";
        } else {
            a = "nolist";
        }
        this.Ab = this.Nd[a] || this.Ab;
        Hs(this);
    };
    Gs.prototype.F = function () {
        this.Ab = this.Nd["default"] || this.Ab; // backtube: IE8 rejects .default
        Hs(this);
    };
    Gs.prototype.B = function () {
        this.Ab = this.Nd.first || this.Ab;
        Hs(this);
    };
    function Os(a, b, c, d, e, f, k, m) {
        this.G = a;
        this.fa = b || n;
        this.H = c || n;
        this.Z = p;
        this.F = k || p;
        this.Qa = m || n;
        this.gb(d);
    }
    var Ps = {
        FACEBOOK: "share_facebook",
        BLOGGER: "share_blogger",
        TWITTER: "share_twitter",
        GOOGLEPLUS: "share_gplus"
    };
    function Qs(a) {
        var b = ["h", "m", "s"];
        var c = Rb(b);
        c.reverse();
        var d = {};
        a = a.toLowerCase().match(/\d+\s*[hms]?/g) || [];
        a = Eb(a, function (a) {
            var b = (a.match(/[hms]/) || [""])[0];
            if (b) {
                d[b] = parseInt(a.match(/\d+/)[0], 10);
                return p;
            } else {
                return l;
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
        z(b, function (a) {
            if (d[a]) {
                f += d[a] + a;
            }
        });
        return f || n;
    }
    r = Os.prototype;
    r.gb = function (a) {
        var b = ag() + "/share_ajax";
        var c = {
            action_get_share_box: 1,
            video_id: this.fa,
            list: this.H,
            feature: this.Qa
        };
        if (this.F) {
            c.new_share = 1;
        }
        X(b, {
            format: "JSON",
            M: c,
            C: function (b, c) {
                this.G.innerHTML = c.share_html;
                this.Ie = c.url_short;
                this.He = c.url_long;
                this.Qh = c.lang;
                this.od = n;
                if ("session_index" in c) {
                    this.od = c.session_index;
                }
                this.Ue = n;
                if ("delegated_session_id" in c) {
                    this.Ue = c.delegated_session_id;
                }
                this.Cb();
                if (a) {
                    a();
                }
                this.ub();
            },
            S: this
        });
    };
    r.Cb = function () {
        var a = H("share-panel-show-url-options");
        S(a, "click", v(this.eh, this));
        a = H("share-panel-show-more");
        S(a, "click", v(this.Zg, this));
        a = H("share-panel-services", this.G);
        S(a, "click", v(this.$g, this));
        a = H("share-panel-embed", this.G);
        S(a, "click", v(this.Xg, this));
        a = H("share-panel-email", this.G);
        S(a, "click", v(this.Wg, this));
        if ((a = H("share-panel-hangout", this.G))) {
            S(a, "click", v(this.Yg, this));
        }
        this.i = H("share-panel-url", this.G);
        S(this.i, "click", v(this.fh, this));
        S(
            this.i,
            "focus",
            v(function () {
                A(this.i, "focused");
            }, this)
        );
        S(
            this.i,
            "blur",
            v(function () {
                C(this.i, "focused");
            }, this)
        );
        this.za = H("share-panel-long-url", this.G);
        this.Ga = H("share-panel-start-at-container", this.G);
        this.k = H("share-panel-start-at", this.G);
        this.g = H("share-panel-start-at-time", this.G);
        S(this.g, "change", v(this.Vg, this));
        S(this.g, "click", v(this.dh, this));
        S(
            this.g,
            "focus",
            v(function () {
                A(this.g, "focused");
            }, this)
        );
        S(
            this.g,
            "blur",
            v(function () {
                C(this.g, "focused");
            }, this)
        );
        this.pa = H("share-panel-hd", this.G);
        this.B = H("share-panel-url-options", this.G);
        S(this.B, "click", v(this.nc, this));
        this.N = H("share-panel-services", this.G);
        this.ka = H("share-panel-buttons", this.G);
        a = H("share-panel-show-more", this.G);
        S(a, "click", v(this.bh, this));
        T(this.G, "click", v(this.ah, this), "share-service-button");
        if (this.F) {
            T(this.G, "click", v(this.gh, this), "share-service-expand-arrow");
            this.j = H("share-panel-services-container", this.G);
            S(F("share-with-playlist"), "click", v(this.jh, this));
            S(F("share-with-playlist-current"), "click", v(this.hh, this));
            S(F("share-with-playlist-first"), "click", v(this.ih, this));
        }
    };
    r.gh = function (a) {
        var b = J(a.target, "secondary");
        a = H("overlay", b);
        var c = D(b, "expanded");
        var d = U.Dj() ? "right" : "left";
        var e = c ? "0px" : Pf(b).width + "px";
        a.style[d] = e;
        a = c ? qp(a) : 0;
        P(function () {
            dc(b, "expanded");
        }, a);
    };
    r.ub = function () {
        this.nc();
        if (this.i && !D(this.i, "focused")) {
            this.i.focus();
            this.i.select();
        }
    };
    function Rs(a) {
        var b = Ss;
        if (b.g && !D(b.g, "focused") && !b.Z) {
            b.g.value = a;
            b.nc();
        }
    }
    r.nc = function () {
        if (!D(this.i, "focused")) {
            var a = this.Ie;
            if (this.za && this.za.checked) {
                a = this.He;
            }
            var b = {};
            if (this.pa && this.pa.checked) {
                b.hd = 1;
            }
            var c = !this.k.disabled && this.k.checked && Qs(this.g.value);
            if (c) {
                b.t = c;
            }
            a = og(a, b);
            if ((b = L("CONVERSION_CONFIG_DICT"))) {
                b = Ii("aid-" + b.uid);
                b = !ja(b) ? n : b;
            } else {
                b = n;
            }
            c = window.location.hash;
            if (!c || c.length < 5) {
                c = n;
            } else {
                c = mg(c).aid;
                c = u(c) ? c : n;
            }
            if ((b = c ? c : b && b.aid ? b.aid : n)) {
                var d;
                var b = {
                    aid: b
                };
                var c = "";
                var c = "#".charAt(1) == "!" ? "#".substr(0, 2) : "#";
                var e = mg("#");
                for (d in b) {
                    e[d] = b[d];
                }
                d = c + ng(e);
                a = a + d;
            }
            if (this.i.value != a) {
                this.i.value = a;
            }
        }
    };
    r.Vg = function () {
        this.Z = l;
        this.k.checked = l;
        this.nc();
    };
    r.dh = function () {
        this.k.checked = l;
        if (!this.g.value.match(/[1-9]/)) {
            this.g.value = "";
        }
    };
    r.fh = function () {
        this.i.select();
    };
    r.Wg = function () {
        var a = Qn.getInstance();
        Sn(a, this.ka);
        Sn(a, this.B);
        Sn(a, this.N);
        if (this.e) {
            U.hide(this.e);
        }
        if (this.j) {
            U.hide(this.j);
        }
        if (!this.b) {
            this.b = H("share-panel-email-container", this.G);
        }
        U.hc(this.b);
        if (!R(this.b, "disabled") && U.ra(this.b)) {
            if (this.ia) {
                this.ia.ub();
            } else {
                this.ia = new Ds(this.b, this.od, this.fa, this.H, this.F);
            }
        }
        zq("share_mail");
    };
    r.Yg = function () {
        var a = L("PLAYER_REFERENCE");
        if (a && a.pauseVideo) {
            a.pauseVideo();
        }
        var a = og("https://talkgadget.google.com/hangouts", {
            hl: this.Qh,
            authuser: this.od,
            eid: this.Ue,
            gid: "youtube",
            gd: this.fa,
            hs: 5
        });
        var b = window.screen.height;
        var c = Math.min(window.screen.width * 0.9, 1000);
        var b = Math.min(b * 0.9, 800);
        Nm("HANGOUT", this.fa + "");
        op(a, {
            width: c,
            height: b
        });
    };
    r.Xg = function () {
        var a = Qn.getInstance();
        Sn(a, this.ka);
        Sn(a, this.B);
        Sn(a, this.N);
        if (this.b) {
            U.hide(this.b);
        }
        if (this.j) {
            U.hide(this.j);
        }
        if (!this.e) {
            this.e = H("share-panel-embed-container", this.G);
        }
        U.hc(this.e);
        if (!R(this.e, "disabled") && U.ra(this.e)) {
            if (this.la) {
                this.la.ub();
            } else {
                this.la = new Gs(this.e, this.fa, this.H, this.F);
            }
        }
        zq("share_embed");
    };
    r.ah = function (a) {
        a = R(a.currentTarget, "service-name") || "";
        if ((a = Ps[a])) {
            zq(a);
        }
    };
    r.eh = function () {
        Sn(Qn.getInstance(), this.N);
        if (this.b) {
            U.hide(this.b);
        }
        if (this.e) {
            U.hide(this.e);
        }
    };
    r.Zg = function () {
        Sn(Qn.getInstance(), this.B);
        if (this.b) {
            U.hide(this.b);
        }
        if (this.e) {
            U.hide(this.e);
        }
    };
    r.bh = function () {
        Ts(this);
    };
    r.$g = function () {
        Ts(this);
        if (this.j) {
            U.show(this.j);
        }
    };
    function Ts(a) {
        if (a.b) {
            U.hide(a.b);
        }
        if (a.e) {
            U.hide(a.e);
        }
    }
    r.jh = function (a) {
        Us(this);
        var b = p;
        if (a.target.checked) {
            b = Ed(F("share-with-playlist-first"), "li");
            b = D(b, "yt-uix-button-menu-item-selected");
        }
        Vs(this, a.target.checked, b);
    };
    function Ws(a) {
        F("share-with-playlist").checked = l;
        Us(a);
    }
    function Us(a) {
        var b = F("share-with-playlist").checked;
        a.k.disabled = b;
        a.g.disabled = b;
        if (a.F && a.Ga) {
            U.ja(a.Ga, !b);
        }
    }
    r.hh = function () {
        Ws(this);
        Vs(this, l);
    };
    r.ih = function () {
        Ws(this);
        Vs(this, l, l);
    };
    function Vs(a, b, c) {
        var d = {
            action_get_share_urls: 1,
            video_id: a.fa
        };
        if (b) {
            d.list = a.H;
        }
        if (c) {
            d.use_first_video = l;
        }
        X("share_ajax", {
            format: "JSON",
            M: d,
            C: function (a, b) {
                this.Ie = b.url_short;
                this.He = b.url_long;
                this.nc();
                F("share-services-container").innerHTML = b.share_services_html;
            },
            S: a
        });
    }
    function Xs() {
        this.b = {};
    }
    y(Xs, kn);
    ca(Xs);
    Xs.prototype.Y = "tabs";
    Xs.prototype.register = function () {
        Z(this, "click", this.e, "tab");
    };
    Xs.prototype.e = function (a) {
        var b = this.aa(a);
        var c = Y(this, "selected");
        var d = this.o(b, "uix-tabs-selected-extra-class");
        if ((b = H(c, b))) {
            var e = Ys(this, b);
            Io(b, c);
            if (d) {
                Io(b, d);
            }
            U.hide(e);
        }
        b = Ys(this, a);
        Ho(a, c);
        if (d) {
            Ho(a, d);
        }
        U.show(b);
    };
    function Ys(a, b) {
        var c = a.o(b, "uix-tabs-target-id");
        return F(c);
    }
    function Zs(a) {
        var b = F("insight-optout-form");
        if (b) {
            rh(b, {
                format: "XML",
                M: {
                    opt_out: a
                },
                C: function () {
                    var b = F("insight-public");
                    cc(F("insight-private"), "selected", a);
                    cc(b, "selected", !a);
                },
                Ba: function (a, b) {
                    F("insight-optout-response").innerHTML = "error_message" in b ? b.error_message : "";
                }
            });
        }
    }
    function $s() {
        var a = F("stats-opt-out-chbox");
        if (a) {
            S(a, "change", function () {
                Zs(!a.checked);
            });
        }
        jn(Xs);
    }
    function at(a, b, c) {
        c = c || {};
        yh(v(bt, s, a, b, c), c.onError);
    }
    function bt(a, b, c) {
        var d = {};
        if (b === 0) {
            d.action_like_video = 1;
        } else if (b === 1) {
            d.action_dislike_video = 1;
        } else {
            d.action_indifferent_video = 1;
        }
        d.video_id = a;
        d.plid = c.mi;
        a = {
            screen: ng({
                h: screen.height,
                w: screen.width,
                d: screen.colorDepth
            }),
            session_token: N("watch_actions_ajax")
        };
        if (c.nf) {
            a.station_id = c.nf;
        }
        X("/watch_actions_ajax", {
            format: "XML",
            method: "POST",
            M: d,
            K: a,
            C: c.C,
            onError: c.onError,
            Ba: c.Ba
        });
        if (b === 0) {
            zq("like");
        } else if (b === 1) {
            zq("dislike");
        }
    }
    function ct(a, b) {
        var c = F("flag-video-form");
        var d = F("flag-video-menu");
        if (c && d) {
            new dt(c, d, a, b);
        }
    }
    function dt(a, b, c, d) {
        this.O = a;
        this.ha = b;
        S(this.O, "submit", v(this.e, this));
        af(this.ha, v(this.b, this));
        S(F("flag-video-cancel"), "click", function (a) {
            a.preventDefault();
            c();
        });
        this.Ig = d;
    }
    dt.prototype.b = function (a) {
        var b;
        b = a.currentTarget;
        var c = et(this, b);
        a = R(b, "show-textbox-with-label");
        var d = !!R(b, "include-time");
        var e = !!R(b, "show-hate-group");
        var f = R(b, "popup-url");
        var k = R(b, "result-message") || "default";
        b = !!R(b, "no-post");
        var m = c.Hi;
        this.O.reason.value = c.reason;
        this.O.sub_reason.value = m;
        c = F("flag-video-more-info-comment");
        if (a) {
            F("flag-video-more-info-textarea-label").innerHTML = a;
        }
        U.ja(c, !!a);
        U.ja(F("flag-video-more-info-time"), d);
        U.ja(F("flag-video-more-info-hate-group"), e);
        if (f) {
            op(f, {
                target: "atmfc",
                width: 900,
                height: 700,
                left: 0,
                top: 0,
                status: "yes",
                toolbar: "no",
                menubar: "no",
                location: "no",
                scrollbars: "yes"
            });
        }
        if (b) {
            U.hide(this.O);
            ft(k);
        } else {
            Q(this.O, "result-message", k);
            U.show(this.O);
        }
    };
    function et(a, b) {
        var c = qn.getInstance();
        var d = sn(c, a.ha);
        tn(c, d);
        c = H(Y(c, "content"), d);
        d = H("label", b);
        c.innerHTML = Cd(d);
        c = G("selected", a.ha);
        z(c, function (a) {
            C(a, "selected", "child-selected");
        });
        A(b, "selected");
        c = "";
        if ((d = R(b, "subreason") || "")) {
            var e = Ed(b.parentNode, "li");
            var c = R(e, "reason") || "";
            A(e, "selected", "child-selected");
        } else {
            c = R(b, "reason") || "";
        }
        return {
            reason: c,
            Hi: d
        };
    }
    dt.prototype.e = function (a) {
        a.preventDefault();
        var b = F("flag-video-submit");
        b.disabled = l;
        var c = R(this.O, "result-message");
        X(this.O.action, {
            format: "XML",
            method: "POST",
            lc: Sd(this.O),
            C: function () {
                ft(c);
                this.Ig.call(s);
            },
            onError: function (a, c) {
                gt();
                var f = F("flag-video-error");
                if (c && c.error_message) {
                    H("yt-alert-content", f).innerHTML = c.error_message;
                }
                U.show(f);
                b.disabled = p;
            },
            S: this
        });
    };
    function ft(a) {
        gt();
        U.hide("flag-video-form-container");
        U.show("flag-video-result-" + a);
    }
    function gt() {
        var a = G("flag-video-result", F("flag-video-results-container"));
        z(a, function (a) {
            U.hide(a);
        });
    }
    var Ss;
    var ht;
    function it() {
        var a = F("watch-like-unlike");
        if (D(a, "liked")) {
            return 0;
        } else if (D(a, "unliked")) {
            return 1;
        } else {
            return 2;
        }
    }
    function jt(a) {
        var b = F("watch-like-unlike");
        var b = G(Y(qn.getInstance()), b);
        z(b, function (b) {
            if (!D(b, "yt-always-enabled")) {
                b.disabled = !a;
            }
        });
    }
    function kt(a) {
        if (!L("LOGGED_IN")) {
            var b = "rating-enabled=" + L("ALLOW_RATINGS");
            if (a === 0) {
                Lm("logged-out-like", b, h);
            } else if (a === 1) {
                Lm("logged-out-dislike", b, h);
            }
        }
        if (L("ALLOW_RATINGS")) {
            if ((b = !lt())) {
                if (L("YPC_CAN_RATE_VIDEO")) {
                    b = p;
                } else {
                    mt("watch-actions-rental-required");
                    b = l;
                }
                b = !b;
            }
            if (b) {
                if (L("YPC_SHOW_VPPA_CONFIRM_RATING") && !confirm(ze("VPPA_CONFIRM"))) {
                    nt();
                } else {
                    if (a !== 2) {
                        ot();
                    }
                    jt(p);
                    var c = L("VIDEO_ID");
                    at(c, a, {
                        mi: L("PLAYBACK_ID"),
                        nf: L("STATION_ID"),
                        C: function (b, e) {
                            var f = F("watch-like-unlike");
                            if (a === 0) {
                                bc(f, "unliked", "liked");
                                if (e.show_feed_privacy_dialog == "True") {
                                    W("SHOW-FEED-PRIVACY-LIKE-DIALOG", c);
                                }
                            } else if (a === 1) {
                                bc(f, "liked", "unliked");
                            } else {
                                C(f, "liked", "unliked");
                            }
                            if (a !== 2) {
                                pt(e.html_content);
                                Ep(F("watch-actions-ajax"));
                            }
                        },
                        onError: qt,
                        Ba: function () {
                            jt(l);
                        }
                    });
                }
            }
        } else {
            mt("watch-actions-ratings-disabled");
        }
    }
    var rt = n;
    var st = n;
    function tt(a) {
        var b = L("VIDEO_ID");
        var c = ut("watch-actions-share-panel");
        if (b != rt || n != st) {
            rt = b;
            st = n;
            mt("watch-actions-share");
            U.show("watch-actions-share-loading");
            W("watch-actions-player-sidebar-height-changed");
            U.hide("watch-actions-share-panel");
            Ss = new Os(
                c,
                b,
                n,
                function () {
                    U.hide("watch-actions-share-loading");
                    mt("watch-actions-share-panel");
                },
                0,
                0,
                p,
                "player_detailpage"
            );
        } else {
            mt("watch-actions-share");
            mt("watch-actions-share-panel");
            Ss.ub();
            W("watch-actions-player-sidebar-height-changed");
        }
        if (a) {
            Lm("shareOpenedFromFlash", h, h);
        } else {
            Lm("shareOpenedFromActionBar", h, h);
        }
        var d = Hp();
        var e = ve(function () {
            var a = D(F("watch-share"), "active");
            if (!d || !a) {
                xe(e);
            } else {
                var a = [];
                for (var b = Math.floor(d.getCurrentTime()); b > 0;) {
                    a.unshift(b % 60);
                    b = Math.floor(b / 60);
                }
                while (a.length < 2) {
                    a.unshift(0);
                }
                a = Fb(a, function (a, b) {
                    if (b > 0 && a < 10) {
                        return "0" + a;
                    } else {
                        return a;
                    }
                });
                Rs(a.join(":"));
            }
        }, 1000);
        zq("share");
    }
    function vt(a) {
        var b = !D(a, "active");
        nt();
        if (b) {
            A(a, "active");
            To(Ro.getInstance(), a);
        }
        return b;
    }
    function ot() {
        mt("watch-actions-loading");
        W("watch-actions-player-sidebar-height-changed");
    }
    function pt(a) {
        ut("watch-actions-ajax").innerHTML = a;
        mt("watch-actions-ajax");
    }
    function qt(a, b) {
        var c = b && (b.error_message || (b.errors && b.errors[0]));
        if (!c) {
            c = ze("WATCH_ERROR_MESSAGE");
        }
        ut("watch-error-string").innerHTML = c;
        mt("watch-actions-error");
    }
    var wt = {};
    function ut(a) {
        if (!(a in wt)) {
            wt[a] = F(a);
        }
        return wt[a];
    }
    function mt(a) {
        var b = ut("watch-actions-area-container");
        a = ut(a);
        var c = ut("watch-actions-loading");
        var d = ut("watch-actions-area");
        if (!U.ra(b)) {
            b.style.height = "0px";
            U.show(b);
        }
        U.hide(c);
        U.show(a);
        A(b, "transitioning");
        var e = d.offsetHeight + "px";
        P(function () {
            b.style.height = e;
            W("watch-actions-player-sidebar-height-changed");
        }, 0);
        P(function () {
            if (b.style.height == e) {
                C(b, "transitioning");
                b.style.height = "auto";
            }
        }, 500);
    }
    function nt() {
        var a = ut("watch-actions-area-container");
        U.hide(a);
        a = G("watch-actions-panel", a);
        z(a, function (a) {
            U.hide(a);
        });
        W("watch-actions-player-sidebar-height-changed");
        ut("watch-actions-ajax").innerHTML = "";
        var a = ut("watch-actions");
        var b = ut("watch-subactions");
        var a = ad("button", n, a);
        if (b) {
            b = ad("button", n, b);
            Sb(Rb(a), Rb(b));
        }
        z(a, function (a) {
            C(a, "active");
        });
    }
    function lt() {
        if (!L("LOGGED_IN")) {
            mt("watch-actions-logged-out");
            return l;
        } else {
            return p;
        }
    }
    var xt;
    var zt;
    var At;
    function Bt(a) {
        this.e = a;
        this.ha = F("shared-addto-menu");
        this.i = R(this.e, "feature") || "";
        this.F = D(this.e, "watch");
        this.k = R(this.e, "video-ids") || "";
        this.za = this.k.split(",");
        if (!ea(At)) {
            At = D(this.ha, "lightweight-panel");
        }
        if ((a = H("sign-in", this.ha))) {
            S(a, "click", v(this.xh, this));
        } else {
            Ct(this);
        }
    }
    function Ct(a) {
        var b = {
            action_get_dropdown: "1"
        };
        if (a.i) {
            b.feature = a.i;
        }
        X("/addto_ajax", {
            Qc: l,
            format: "XML",
            method: "GET",
            S: a,
            M: b,
            C: function (a, b) {
                this.ha.innerHTML = b.html_content || "";
                cc(this.ha, "ie", E);
                this.Cb();
                Dt(this);
            }
        });
    }
    r = Bt.prototype;
    r.Cb = function () {
        this.b = {};
        this.b.list = F("addto-list-panel");
        this.b.Cd = F("addto-list-saved-panel");
        this.b.Rc = F("addto-list-error-panel");
        this.b.bb = F("addto-note-input-panel");
        this.b.se = F("addto-note-saving-panel");
        this.b.Ae = F("addto-note-saved-panel");
        this.b.Ed = F("addto-note-error-panel");
        this.b.Ua = F("addto-create-panel");
        this.g = this.b.list;
        T(this.b.list, "click", v(this.Rg, this), "yt-uix-button-menu-item");
        this.j = H("playlist-save-note", this.b.bb);
        S(this.j, "click", v(this.Sg, this));
        var a = H("close-button", this.ha);
        S(a, "click", v(this.Qg, this));
    };
    function Dt(a) {
        var b = [];
        Sb(b, G("playlist-name", a.b.list));
        z(b, function (a) {
            var b = F(a);
            var e = Qe(b);
            var f = b.innerHTML != e;
            b.innerHTML = e;
            if (f) {
                a = J(a, "yt-uix-button-menu-item");
                a.title = R(a, "possible-tooltip");
            }
        });
    }
    r.Rg = function (a) {
        a.stopPropagation();
        var b = a.currentTarget;
        To(Ro.getInstance(), b);
        a = R(b, "list-action");
        var c = R(b, "item-id") || "";
        var b = R(b, "item-name") || "";
        switch (a) {
            case "create-playlist":
                Et(this);
                break;
            case "favorites":
                Ft(this, "FL");
                Gt(this, b);
                break;
            case "watch-later":
                Ft(this, "WL");
                Gt(this, b);
                break;
            case "playlist":
                Ft(this, "PL", c);
                if (this.za.length > 1) {
                    Gt(this, b);
                } else {
                    Ht(this, b);
                }
        }
    };
    function Gt(a, b) {
        H("addto-title", a.b.Cd).innerHTML = b;
        C(a.ha, "lightweight-panel");
        It(a, a.b.Cd, l);
        var c = H("close-note", a.ha);
        U.show(c);
    }
    function Ht(a, b) {
        H("addto-title", a.b.bb).innerHTML = ob(b);
        It(a, a.b.bb, l);
        var c = H("close-note", a.ha);
        U.show(c);
        var d = F("addto-note");
        S(d, "keydown", v(a.Me, a));
        S(d, "paste", v(a.Me, a));
        Jt(a.b.bb, function () {
            d.focus();
        });
    }
    function Jt(a, b) {
        if (b) {
            var c = Dc
                ? "webkitTransitionEnd"
                : Bc
                  ? "oTransitionEnd"
                  : Cc
                    ? "transitionend"
                    : E && Qc(10)
                      ? "MSTransitionEnd"
                      : n;
            if (c) {
                Ze(a, c, function () {
                    b();
                });
            } else {
                b();
            }
        }
    }
    r.Me = function (a) {
        var b = a.target;
        var c = H("addto-note-label", this.b.bb);
        P(
            v(function () {
                var a = kb(b.value);
                if (a) {
                    U.show(c);
                } else {
                    U.hide(c);
                }
                if (!a && this.N && this.H) {
                    Pe(this.j, l);
                } else {
                    Pe(this.j, p);
                }
            }, this),
            0
        );
    };
    function It(a, b, c) {
        c = c ? "slide" : "fade";
        var d = ["fade", "slide"];
        bc(a.g, d, c);
        bc(b, d, c);
        if (At && b == a.b.list) {
            A(a.ha, "lightweight-panel");
        }
        if (D(b, "dismissed-panel")) {
            C(b, "dismissed-panel");
            C(a.g, "active-panel");
        } else {
            ac(a.g, "active-panel", "dismissed-panel");
        }
        A(b, "active-panel");
        a.g = b;
    }
    function Et(a) {
        It(a, a.b.Ua, l);
        Kt(a);
        Fe(a.ha, "video-ids");
        var b = F("addto-create-playlist");
        S(b, "keydown", v(a.Id, a));
        S(b, "paste", v(a.Id, a));
        Jt(a.b.Ua, function () {
            b.focus();
        });
        var c = H("addto-create-cancel-button", a.b.Ua);
        S(
            c,
            "click",
            v(function () {
                Lt(this);
            }, a)
        );
        c = H("create-playlist-button", a.b.Ua);
        S(c, "click", v(a.Bh, a));
    }
    function Kt(a) {
        a.ka = H("addto-create-playlist", a.b.Ua);
        a.Z = H("addto-create-playlist-label", a.b.Ua);
        a.la = H("create-playlist-button", a.b.Ua);
        a.B = H("privacy-form", a.b.Ua);
        T(a.B, "click", v(a.Id, a), "playlist-privacy-option");
    }
    r.Bh = function () {
        var a = this.ka.value;
        this.pa = l;
        var b = parseInt(Xd(this.B), 10);
        Ft(this, "PL", n, a, b);
        Ht(this, a);
    };
    r.Id = function () {
        P(
            v(function () {
                var a = kb(this.ka.value);
                if (a) {
                    U.show(this.Z);
                } else {
                    U.hide(this.Z);
                }
                var b = Xd(this.B);
                if (a || !b) {
                    Pe(this.la, p);
                } else {
                    Pe(this.la, l);
                }
            }, this),
            0
        );
    };
    r.Qg = function () {
        Lt(this);
    };
    function Lt(a) {
        var b = qn.getInstance();
        var c = sn(b, a.ha);
        if (c && R(c, "video-ids") == a.k) {
            tn(b, c);
        }
    }
    function Ft(a, b, c, d, e) {
        a.ia = b;
        Cs({
            na: a.k,
            Ee: a.ia,
            Ug: c,
            Ge: d,
            Fe: e,
            Fd: a.i,
            C: a.nh,
            onError: a.mh,
            S: a
        });
        Fe(a.ha, "video-ids");
        b = "";
        switch (a.ia) {
            case "PL":
                b = d ? "new_pl" : "pl";
                break;
            case "FL":
                b = "fav";
                break;
            case "WL":
                b = "wl";
        }
        d = {
            list: b,
            feature: a.i
        };
        if ((b = Ed(a.e, "a", n)) && b.href) {
            b = lg(b.href);
            d.link_feature = b.feature || "";
        }
        d = ng(d);
        Lm("addto", d, h);
        if (a.F) {
            zq("add_to_playlist");
        }
    }
    r.nh = function (a, b) {
        this.N = b.list_id || "";
        this.H = b.setvideo_id || "";
        var c = b.html_content || "";
        var d = b.list_url || "";
        var e = b.show_private_video_warning == "True";
        if (this.N && this.H) {
            var f = H("addto-title", this.ha);
            var k = document.createElement("a");
            k.href = d;
            k.innerHTML = f.innerHTML;
            md(f);
            f.appendChild(k);
            if (!kb(F("addto-note").value)) {
                Pe(this.j, l);
            }
            if (e && (d = G("private-video-warning", this.ha))) {
                U.show.apply(U, d);
            }
        }
        if (!this.F && (d = J(this.e, "ux-thumb-wrap"))) {
            if ((e = H("video-in-quicklist", d))) {
                qd(e);
            }
            e = document.createElement("span");
            e.className = "video-in-quicklist";
            e.innerHTML = c;
            d.appendChild(e);
        }
    };
    r.mh = function (a, b) {
        var c = b && b.error_message;
        if (c) {
            H("error-details", this.b.Rc).innerHTML = c;
            var c = H("show-menu-link", this.b.Rc);
            var d = S(
                c,
                "click",
                v(function (a) {
                    a.preventDefault();
                    $e(d);
                    C(this.b.bb, "dismissed-panel", "fade", "slide");
                    C(this.b.Cd, "dismissed-panel", "fade", "slide");
                    a = H("close-note", this.ha);
                    U.hide(a);
                    if (this.pa) {
                        It(this, this.b.Ua, l);
                    } else {
                        It(this, this.b.list, l);
                    }
                }, this)
            );
            if ((c = F("addto-create-name"))) {
                c.disabled = p;
            }
            C(this.b.Rc, "dismissed-panel", "fade", "slide");
            It(this, this.b.Rc);
        } else {
            Lt(this);
        }
        if (this.F) {
            qt(0, b);
        }
    };
    r.Sg = function () {
        X("/playlist_bar_ajax", {
            method: "POST",
            Qc: l,
            M: {
                action_set_playlist_item_annotation: 1
            },
            K: {
                annotation: F("addto-note").value,
                playlist_id: this.N,
                setvideo_id: this.H,
                session_token: N("playlist_bar_ajax")
            },
            C: this.lh,
            onError: this.kh,
            S: this
        });
        It(this, this.b.se);
    };
    r.lh = function () {
        var a = H("addto-title", this.b.bb);
        var b = Le(a);
        A(b, "yt-uix-tooltip-reverse");
        H("panel-content", this.b.Ae).appendChild(b);
        It(this, this.b.Ae);
        P(
            v(function () {
                To(Ro.getInstance(), b);
                Lt(this);
            }, this),
            3000
        );
    };
    r.kh = function (a, b) {
        var c = b && b.errors;
        if (c) {
            var d = H("error-details", this.b.Ed);
            md(d);
            z(c, function (a) {
                var b = document.createElement("li");
                b.innerHTML = a;
                d.appendChild(b);
            });
            var c = H("add-note-link", this.b.Ed);
            var e = S(
                c,
                "click",
                v(function (a) {
                    a.preventDefault();
                    $e(e);
                    C(this.b.se, "dismissed-panel");
                    It(this, this.b.bb);
                }, this)
            );
            It(this, this.b.Ed);
        } else {
            Lt(this);
        }
    };
    r.xh = function () {
        var a = qg("/addto_ajax", {
            action_redirect_to_signin_with_add: 1,
            list_type: "WL",
            video_ids: this.k,
            next_url: document.location
        });
        var b = document.createElement("form");
        b.action = a;
        b.method = "POST";
        a = document.createElement("input");
        a.type = "hidden";
        a.name = "session_token";
        a.value = N("addto_ajax_logged_out");
        b.appendChild(a);
        document.body.appendChild(b);
        b.submit();
    };
    var Mt = p;
    function Nt(a, b, c) {
        this.k = a;
        this.e = b;
        this.j = c;
        this.i = F("logo");
        this.F = Pf(this.i).width;
        a = ad("map", n, F("logo-container"))[0];
        S(a, "mouseover", v(this.qh, this));
        S(a, "mouseout", v(this.ph, this));
        setTimeout(v(this.rh, this), this.j);
    }
    var Ot = 1000 / 30;
    r = Nt.prototype;
    r.Pc = p;
    r.yd = p;
    r.Gd = p;
    r.qh = function () {
        this.Gd = l;
        if (!this.Pc && this.yd) {
            this.vd();
        }
    };
    r.ph = function () {
        this.Gd = p;
        if (!this.Pc && this.yd) {
            clearTimeout(this.g);
            this.b = n;
            Pt(this, 0);
        }
    };
    function Pt(a, b) {
        U.setProperty(a.i, "backgroundPosition", b + "px 0");
    }
    r.vd = function () {
        this.g = setTimeout(v(this.vd, this), Ot);
        var a = w();
        this.b = this.b || a;
        Pt(this, -Math.floor((((a - this.b || 1) % this.e) / this.e) * this.k) * this.F);
    };
    r.rh = function () {
        this.yd = this.Pc = l;
        this.vd();
        setTimeout(v(this.Mh, this), this.e);
    };
    r.Mh = function () {
        if (!this.Gd) {
            clearTimeout(this.g);
            this.b = n;
            Pt(this, 0);
        }
        this.Pc = p;
    };
    var Qt;
    var Rt;
    var St;
    function Tt() {
        Rt.style.marginTop = Pf(St).height + "px";
    }
    var Ut = [];
    var Vt = [];
    var Wt = -2;
    function Xt() {
        if (Wt == -2) {
            Wt = parseInt(mf("ACTIVITY", "-1"), 10);
            S(document, "keypress", Yt);
            S(document, "click", Zt);
            var a = L("LIST_AUTO_PLAY_VALUE");
            if (!a || !(a > 1)) {
                $t();
            }
        }
    }
    function Yt() {
        $t();
    }
    function Zt() {
        $t();
    }
    function $t() {
        Xt();
        var a = w();
        if (!(a - Wt < 1000)) {
            Wt = a;
            lf("ACTIVITY", "" + a);
        }
    }
    function au() {
        if (Wt == -1 || Wt == -2) {
            return -1;
        } else {
            return Math.max(w() - Wt, 0);
        }
    }
    function bu(a, b, c, d, e, f) {
        this.b = n;
        this.B = c;
        this.i = a;
        this.F = b;
        this.g = d;
        this.k =
            L("GOOGLEPLUS_HOST") +
            (e != n ? "/u/" + e : "") +
            (f != n ? "/b/" + f : "") +
            "/_/notifications/frame#pid=36";
        this.j = F(a);
    }
    function cu(a, b, c, d) {
        return {
            onOpen: v(function (a) {
                return a.openInto(c);
            }, a),
            onReady: v(function () {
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
    function du(a, b, c) {
        if (typeof c === "undefined") {
            a[b]();
        } else {
            a[b](c);
        }
    }
    bu.prototype.gb = function (a) {
        var b = {
            setNotificationWidgetHeight: v(function (a) {
                this.j.style.height = a;
            }, this),
            setNotificationText: v(function (a) {
                this.B(parseInt(a, 10));
            }, this),
            hideNotificationWidget: function () {
                if (a.hideNotificationWidget) {
                    a.hideNotificationWidget();
                }
            },
            openSharebox: function () {},
            onError: function () {}
        };
        this.b = iframes.open(
            this.k,
            {
                style: "iframe-style"
            },
            {
                origin: window.location.protocol + "//" + window.location.hostname,
                source: "yt",
                hl: this.g
            },
            b,
            function () {}
        );
    };
    bu.prototype.load = function (a) {
        iframes.setHandler("iframe-style", cu(this, a, this.i, p));
        iframes.setHandler("onepick", cu(this, a, this.F, l));
        this.gb(a);
    };
    bu.prototype.close = function () {
        du(this.b, "onHide");
    };
    bu.prototype.e = function () {
        return dd(window).height - 60 - 20;
    };
    function eu(a, b) {
        if (b) {
            du(a.b, "onActive");
        } else {
            du(a.b, "onIdle");
        }
    }
    function fu(a, b, c) {
        this.g = this.e = p;
        this.k = 0;
        this.G = F("sb-container");
        this.i = F("sb-button-notify");
        this.F = Oe("SPAN", "yt-uix-button-content", F("sb-button-notify"));
        this.j = F("sb-onepick-target");
        this.b = new bu("sb-target", "sb-onepick-target", v(this.mg, this), a, b, c);
        this.b.load({
            hideNotificationWidget: v(this.be, this),
            showOnepick: v(this.lg, this),
            hideOnepick: v(this.kg, this)
        });
        this.B = Pf(this.j);
        this.ce();
        S(window, "resize", v(this.ce, this));
        S(window, "click", v(this.be, this));
        Xt();
        ve(v(this.jg, this), 120000);
    }
    r = fu.prototype;
    r.vj = function (a) {
        if (this.e) {
            gu(this);
            eu(this.b, l);
        } else {
            if (this.g) {
                hu(this);
            }
            this.b.close();
            iu(this, l, "notif");
            A(this.i, "sb-notif-clicked");
            var b = this.b;
            var c = {
                maxWidgetHeight: b.e()
            };
            du(b.b, "onShowNotificationsOnly", c);
            this.e = l;
            eu(this.b, p);
        }
        ef(a);
    };
    r.wj = function (a) {
        if (this.g) {
            hu(this);
        } else {
            if (this.e) {
                gu(this);
            }
            this.b.close();
            iu(this, l, "sharebox");
            var b = this.b;
            var c = window.location.href;
            if (c.indexOf("/watch?") != -1) {
                du(b.b, "setPrefill", {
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
            du(b.b, "onShowShareboxOnly", {
                maxWidgetHeight: b.e
            });
            this.g = l;
        }
        ef(a);
    };
    function iu(a, b, c) {
        c = "sb-card-" + c;
        if (b) {
            bc(a.G, "sb-off", "sb-on");
            A(a.G, c);
        } else {
            bc(a.G, "sb-on", "sb-off");
            C(a.G, c);
        }
    }
    function hu(a) {
        iu(a, p, "sharebox");
        a.g = p;
    }
    function gu(a) {
        iu(a, p, "notif");
        a.e = p;
        C(a.i, "sb-notif-clicked");
    }
    r.be = function () {
        if (this.e || this.g) {
            this.b.close();
            gu(this);
            hu(this);
            ju(this);
        }
    };
    r.mg = function (a) {
        this.k = a;
        ju(this);
    };
    function ju(a) {
        xd(a.F, a.k + "");
        if (a.k == 0) {
            bc(a.i, "sb-notif-on", "sb-notif-off");
        } else {
            bc(a.i, "sb-notif-off", "sb-notif-on");
        }
    }
    r.lg = function () {
        bc(this.j, "sb-off", "sb-on");
    };
    r.kg = function () {
        bc(this.j, "sb-on", "sb-off");
    };
    r.ce = function () {
        var a = Math.max((dd(window).height - this.B.height) / 2, 0);
        zf(this.j, "top", a + "px");
    };
    r.jg = function () {
        if (au() > 600000) {
            eu(this.b, p);
        } else {
            eu(this.b, l);
        }
    };
    function ku() {
        hb("iframes", {
            callback: function () {
                var a = F("sb-button-notify");
                var b = F("sb-button-share");
                var c = new fu(L("SANDBAR_LOCALE"), L("SESSION_INDEX"), L("SANDBAR_DELEGATED_SESSION_ID"));
                S(a, "click", v(c.vj, c));
                S(b, "click", v(c.wj, c));
                W("sandbar-init");
            },
            _c: {
                jsl: {
                    h: L("GAPI_HINT_PARAMS")
                }
            }
        });
    }
    function lu(a) {
        this.kd = a || window;
        this.Ib = [];
    }
    r = lu.prototype;
    r.kd = n;
    r.Ib = n;
    r.Wa = function (a, b, c, d) {
        c = v(c, d || this.kd);
        a = S(a, b, c);
        this.Ib.push(a);
        return a;
    };
    function mu(a, b, c) {
        c = v(c, a.kd);
        b = Ze(b, "click", c);
        a.Ib.push(b);
    }
    function nu(a, b, c, d, e) {
        d = v(d, a.kd);
        b = T(b, c, d, e);
        a.Ib.push(b);
    }
    r.Uc = function (a) {
        $e(a);
        Ob(this.Ib, a);
    };
    r.removeAll = function () {
        $e(this.Ib);
        this.Ib = [];
    };
    function ou(a, b, c) {
        this.b = n;
        this.G = a;
        this.g = b;
        this.i = c;
        this.e = new lu(this);
    }
    y(ou, Mg);
    r = ou.prototype;
    r.T = function () {
        ou.V.T.call(this);
        this.e.removeAll();
        this.i = this.g = this.G = this.b = n;
    };
    r.init = function () {
        var a = this.g;
        var b = document.createElement("li");
        b.className = "filter-crumb filter-crumb-ghost";
        b.innerHTML =
            '<a class="filter"><span class="filter-text filter-ghost"></span><span class="yt-close">&times;</span></a>';
        a.appendChild(b);
        var a = this.G;
        for (var b = ["filter-crumb", "yt-close"], c = [], d = 0; d < b.length; ++d) {
            var e = b[d];
            if (c.length) {
                c = G(e, a);
            } else {
                var f = [];
                for (var k = 0; k < c.length; ++k) {
                    for (var m = G(e, c[k]), q = 0; q < m.length; ++q) {
                        f.push(m[q]);
                    }
                }
                c = f;
            }
        }
        z(c, this.sh, this);
        a = this.i;
        nu(this.e, a, "mouseover", this.uh, "filter-ghost");
        nu(this.e, a, "mouseout", this.th, "filter-ghost");
    };
    r.sh = function (a) {
        mu(this.e, a, this.Yh);
    };
    r.Yh = function (a) {
        A(J(a.target, "filter-crumb"), "filter-crumb-removed");
    };
    function pu(a) {
        if (!a.b) {
            a.b = H("filter-crumb-ghost", a.G);
        }
        return a.b;
    }
    function qu(a) {
        return D(a, "filter-ghost") && !D(a, "filter-disabled");
    }
    r.uh = function (a) {
        var b = a.target;
        if (qu(b)) {
            a = pu(this);
            var b = Cd(b);
            var c = H("filter-ghost", a);
            xd(c, b);
            A(a, "filter-crumb-active");
        }
    };
    r.th = function (a) {
        if (qu(a.target)) {
            a = pu(this);
            C(a, "filter-crumb-active");
        }
    };
    function ru(a, b) {
        this.k = l;
        this.j = new lu(this);
        this.e = [];
        this.b = gd("audio", {
            autoplay: l,
            volume: 0.7
        });
        var c = gd("source", {
            src: b,
            type: "audio/ogg"
        });
        var d = gd("source", {
            src: a,
            type: "audio/mpeg"
        });
        this.j.Wa(this.b, "playing", this.B);
        this.j.Wa(this.b, "timeupdate", this.H);
        this.b.appendChild(c);
        this.b.appendChild(d);
        document.body.appendChild(this.b);
        this.g = [p, p, p, p];
        this.i = n;
    }
    y(ru, Mg);
    var su = "bounceIn jump pulse shake swing wobble".split(" ");
    var tu = [2, 15.75, 28.5, 29.5];
    ru.prototype.T = function () {
        ru.V.T.call(this);
        this.j.removeAll();
        this.e.length = 0;
        this.b.pause();
        qd(this.b);
        this.b = n;
        qd(this.i);
        this.i = n;
        this.k = p;
    };
    ru.prototype.B = function () {
        this.i = gd("button", {
            id: "harlem-stop-button",
            className: "yt-uix-button yt-uix-button-default"
        });
        this.j.Wa(this.i, "click", this.dispose);
        od(this.i, F("logo-container"));
    };
    ru.prototype.H = function () {
        if (this.k) {
            if (uu(this, this.b.currentTime, 3)) {
                this.g[3] = l;
                this.dispose();
            } else if (uu(this, this.b.currentTime, 2)) {
                this.g[2] = l;
                for (var a = 0; a < this.e.length; a++) {
                    var b = this.e[a];
                    vu(b, "slow-animation", b.b);
                }
            } else if (uu(this, this.b.currentTime, 1)) {
                this.g[1] = l;
                a = F("results");
                wu(this, G("yt-lockup2-thumbnail", a));
                wu(this, G("yt-lockup-thumbnail", a));
                wu(this, G("yt-lockup2-content", a));
                wu(this, G("yt-lockup-content", a));
                wu(this, [F("guide-container")]);
                if ((a = F("yt-masthead-signin"))) {
                    wu(this, [a]);
                }
                if ((a = F("yt-masthead-user"))) {
                    wu(this, rd(a));
                }
                xu(this, "fast-animation");
            } else if (uu(this, this.b.currentTime, 0)) {
                this.g[0] = l;
                wu(this, [F("logo-container")]);
                xu(this, "normal-animation", "shake");
            }
        }
    };
    function uu(a, b, c) {
        if (a.k && b > tu[c] && !a.g[c]) {
            return l;
        } else {
            return p;
        }
    }
    function wu(a, b) {
        if (b) {
            for (var c = 0; c < b.length; c++) {
                if (b[c]) {
                    var d = new yu(b[c]);
                    a.e.push(d);
                    Ng(a, pa(Og, d));
                }
            }
        }
    }
    function xu(a, b, c) {
        for (var d = 0; d < a.e.length; d++) {
            vu(a.e[d], b, c);
        }
    }
    function yu(a) {
        this.g = a;
        this.e = this.b = "";
    }
    y(yu, Mg);
    function vu(a, b, c) {
        zu(a);
        a.b = c || su[Math.floor(Math.random() * su.length)];
        a.e = b;
        window.setTimeout(
            v(function () {
                A(this.g, this.b, b, "infinite-linear");
            }, a),
            0
        );
    }
    function zu(a) {
        if (a.b && a.e) {
            C(a.g, a.b, a.e, "infinite-linear");
            a.b = "";
            a.e = "";
        }
    }
    yu.prototype.T = function () {
        yu.V.T.call(this);
        zu(this);
        this.g = n;
    };
    function Au() {
        this.e = new lu(this);
        this.b = [];
        this.g = n;
    }
    y(Au, Mg);
    ca(Au);
    r = Au.prototype;
    r.T = function () {
        Au.V.T.call(this);
        qd(this.g);
        this.g = n;
        this.e.removeAll();
    };
    r.init = function () {
        var a = G("group-container");
        z(a, this.Vh, this);
        var a = H("search-header");
        var b = H("filter-crumb-list");
        var c = F("filter-dropdown");
        var d;
        if ((d = b)) {
            d = G("filter-crumb", b);
            if (d.length) {
                var e = Rf(b);
                var e = e.left + e.width;
                d = Rf(d[d.length - 1]);
                d = e - (d.left + d.width) >= 184;
            } else {
                d = l;
            }
        }
        if (a && c && d) {
            a = new ou(a, b, c);
            a.init();
            Ng(this, pa(Og, a));
        }
        a = H("translate-all");
        mu(this.e, a, this.Uh);
        if ((a = L("harlem_shake"))) {
            a = new ru(a.mp3Url, a.oggUrl);
            Ng(this, pa(Og, a));
        }
    };
    r.enable = function () {
        this.b.push(V("init-search", this.init, this));
        this.b.push(V("dispose-search", this.dispose, this));
        if (L("PAGE_NAME") == "search") {
            this.init();
        }
    };
    r.disable = function () {
        this.dispose();
        Rg(this.b);
        this.b.length = 0;
    };
    r.Vh = function (a) {
        nu(this.e, a, "mouseover", this.Xh, "group-header");
        nu(this.e, a, "mouseout", this.Wh, "group-header");
    };
    r.Xh = function (a) {
        a = J(a.target, "group-container");
        A(a, "header-hover");
    };
    r.Wh = function (a) {
        a = J(a.target, "group-container");
        C(a, "header-hover");
    };
    r.Uh = function (a) {
        a.preventDefault();
        this.g = Eh(L("TRANSLATION_JS_URL"), function () {
            t("yt.www.search.translation.init")();
        });
    };
    function Bu(a, b, c, d) {
        if (b) {
            W("ypc-delayedloader-load", function () {
                W("ypc-init-purchase-for-item", b);
            });
        } else {
            Cu(a, c, d);
        }
    }
    function Du(a, b, c, d, e) {
        if (c) {
            W("ypc-delayedloader-load", function () {
                W("ypc-subscription-cancel", c);
            });
        } else {
            Eu(a, b, d, e);
        }
    }
    function Fu(a) {
        if (a.length) {
            var b = Tb(a, 0, 40);
            W("subscription-batch-subscribe-loading", b);
            Gu("subscription-subscribe-loading", b);
            var c = {};
            c.session_token = N("subscription_ajax");
            c.a = b.join(",");
            var d = function () {
                W("subscription-batch-subscribe-loaded", b);
                Gu("subscription-subscribe-loaded", b);
            };
            X("/subscription_ajax?action_create_subscription_to_all=1", {
                method: "POST",
                K: c,
                C: function (c, f) {
                    d();
                    var k = f.response;
                    var m = k.id;
                    if (fa(m) && m.length == b.length) {
                        var q = {};
                        z(m, function (a, c) {
                            q[b[c]] = a;
                        });
                        W("subscription-batch-subscribe-success", q);
                        hc(q, function (a, b) {
                            W("subscription-subscribe-success", b, a);
                        });
                        if ((k = k.guide_notification_html_content)) {
                            W("guide-add-subscription", k);
                        }
                        if (a.length) {
                            Fu(a);
                        }
                    }
                },
                onError: function () {
                    d();
                    W("subscription-batch-subscribe-failure", b);
                    Gu("subscription-subscribe-failure", b);
                }
            });
        }
    }
    function Hu(a) {
        if (!nc(a)) {
            var b = kc(a);
            var c = Tb(b, 0, 40);
            var d = [];
            z(c, function (b) {
                d.push(a[b]);
            });
            var e = {};
            z(b, function (b) {
                e[b] = a[b];
            });
            W("subscription-batch-unsubscribe-loading", c);
            Gu("subscription-unsubscirbe-loading", c);
            b = {};
            b.session_token = N("subscription_ajax");
            b.s = d.join(",");
            var f = function () {
                W("subscription-batch-unsubscribe-loaded", c);
                Gu("subscription-unsubscribe-loaded", c);
            };
            X("/subscription_ajax?action_remove_subscriptions=1", {
                method: "POST",
                K: b,
                C: function () {
                    f();
                    W("subscription-batch-unsubscribe-success", c);
                    Gu("subscription-unsubscribe-success", c);
                    if (!nc(e)) {
                        Hu(e);
                    }
                },
                onError: function () {
                    f();
                    W("subscription-batch-unsubscribe-failure", c);
                    Gu("subscription-unsubscribe-failure", c);
                }
            });
        }
    }
    function Iu(a, b, c) {
        Ju(a, b, n, c);
    }
    function Ku(a, b, c) {
        Ju(a, n, b, c);
    }
    function Lu(a, b, c) {
        Mu(a, b, n, c);
    }
    function Nu(a, b, c) {
        Mu(a, n, b, c);
    }
    function Ou(a, b, c, d) {
        Ju(a, b, c, d);
    }
    function Pu(a, b, c, d) {
        a = a.subscriptionElement || n;
        if ((b = b.subscriptionId)) {
            W("subscription-subscribe-success", d, b, a);
        }
    }
    function Qu(a, b) {
        W("subscription-unsubscribe-success", a.itemId, a.subscriptionElement || n);
        if (b) {
            W("subscription-batch-unsubscribe-success", b);
            Gu("subscription-unsubscribe-success", b);
            Gu("subscription-enable-ypc", b);
        }
    }
    function Cu(a, b, c) {
        W("subscription-subscribe-loading", a);
        var d = {};
        d.c = a;
        var e = {};
        e.session_token = N("subscription_ajax");
        var f = L("PLAYBACK_ID");
        if (f) {
            e.plid = f;
        }
        if (c) {
            Ru("/subscription_ajax?action_create_subscription_to_channel=1", d, c);
        }
        X("/subscription_ajax?action_create_subscription_to_channel=1", {
            method: "POST",
            M: d,
            K: e,
            C: function (c, d) {
                var e = d.response;
                W("subscription-subscribe-success", a, e.id, b);
                if (e.show_feed_privacy_dialog) {
                    W("SHOW-FEED-PRIVACY-SUBSCRIBE-DIALOG", a);
                }
                if ((e = e.guide_notification_html_content)) {
                    W("guide-add-subscription", e);
                }
            },
            onError: function () {
                W("subscription-subscribe-failure", a);
            },
            Ba: function () {
                W("subscription-subscribe-loaded", a);
            }
        });
        zq("subscribe", a);
    }
    function Eu(a, b, c, d) {
        W("subscription-unsubscirbe-loading", a);
        var e = {};
        e.session_token = N("subscription_ajax");
        e.s = b;
        if ((b = L("PLAYBACK_ID"))) {
            e.plid = b;
        }
        if (d) {
            Ru("/subscription_ajax?action_remove_subscriptions=1", {}, d);
        }
        X("/subscription_ajax?action_remove_subscriptions=1", {
            method: "POST",
            K: e,
            C: function () {
                W("subscription-unsubscribe-success", a, c);
            },
            onError: function () {
                W("subscription-unsubscribe-failure", a);
            },
            Ba: function () {
                W("subscription-unsubscribe-loaded", a);
            }
        });
        zq("unsubscribe", a);
    }
    function Ju(a, b, c, d) {
        if (b !== n || c !== n) {
            W("subscription-prefs-loading", a);
            var e = {};
            e.session_token = N("subscription_ajax");
            e.subscription_id = a;
            if (b !== n) {
                e.email_on_upload = b;
            }
            if (c !== n) {
                e.modify_uploads_only = l;
                e.uploads_only = c;
            }
            X("/subscription_ajax?action_update_subscription_preferences=1", {
                method: "POST",
                K: e,
                C: function () {
                    W("subscription-prefs-success", a);
                },
                onError: function () {
                    if (d) {
                        d();
                    }
                    W("subscription-prefs-failure", a);
                },
                Ba: function () {
                    W("subscription-prefs-loaded", a);
                }
            });
        }
    }
    function Mu(a, b, c, d) {
        if (a.length && (b !== n || c !== n)) {
            var e = Tb(a, 0, 40);
            W("subscription-batch-prefs-loading", e);
            var f = {};
            f.session_token = N("subscription_ajax");
            f.s = e.join(",");
            if (b !== n) {
                f.email_on_upload = b;
            }
            if (c !== n) {
                f.uploads_only = c;
            }
            var k = function () {
                W("subscription-batch-prefs-loaded", e);
            };
            X("/subscription_ajax?action_update_subscription_preferences_batch=1", {
                method: "POST",
                K: f,
                C: function () {
                    k();
                    W("subscription-batch-prefs-success", e);
                    if (a.length) {
                        Mu(a, b, c, d);
                    }
                },
                onError: function () {
                    k();
                    if (d) {
                        d();
                    }
                    W("subscription-batch-prefs-failure", e);
                }
            });
        }
    }
    function Gu(a, b) {
        z(b, function (b) {
            W(a, b);
        });
    }
    function Ru(a, b, c) {
        a = qg(a, b);
        c = kg(c);
        nm(a, c);
    }
    function Su(a, b) {
        var c = L("RESUME_COOKIE_NAME");
        if (c) {
            var d = mf(c, "").split(",");
            var d = Eb(d, function (b) {
                return b.indexOf(a) != 0 && !!b.length;
            });
            if (d.length >= 4) {
                d.shift();
            }
            d.push(a + ":" + b);
            lf(c, d.join(","), 1814400);
        }
    }
    function Tu(a) {
        var b = L("RESUME_COOKIE_NAME");
        if (b) {
            var c = mf(b, "").split(",");
            var c = Eb(c, function (b) {
                return b.indexOf(a) != 0;
            });
            if (c.length == 0) {
                nf(b);
            } else {
                lf(b, c.join(","), 1814400);
            }
        }
    }
    var Uu = ["ypc-container", "ypc-unsubscribe-link", "ypc-delayedloader-target"];
    var Vu = 2;
    function Wu(a) {
        if (Vu) {
            Gh(L("YPC_LOADER_CSS"));
            var b = L("YPC_LOADER_CONFIGS");
            var c = function () {
                if (!(Vu -= 1)) {
                    Xu(a);
                }
            };
            Eh(L("YPC_LOADER_JS"), c);
            X(b, {
                C: function (a, b) {
                    te(b.ajax_tokens);
                    re(b.configs);
                    ye(b.messages);
                    c();
                }
            });
        } else if (a) {
            a();
        }
    }
    function Xu(a) {
        z(L("YPC_LOADER_CALLBACKS"), function (a) {
            if ((a = t(a))) {
                a();
            }
        });
        if (a) {
            a();
        }
    }
    function Yu(a, b, c) {
        this.g = R(a, "id");
        this.target = a;
        this.j = c;
        this.b = p;
    }
    Yu.prototype.show = function () {
        this.b = p;
        P(v(this.i, this), 1000);
        if (!this.e && !this.j) {
            this.get();
        }
    };
    Yu.prototype.i = function () {
        this.b = l;
        var a = Wn.getInstance();
        var b = a.aa(this.j || this.target);
        if (Ed(b, "body")) {
            var c = Fn(a, b).innerHTML || this.e;
            if (c) {
                var b = this.target;
                var d = a.aa(b);
                if (d) {
                    var e = Fn(a, d);
                    if (e) {
                        e.innerHTML = c;
                        if (D(d, Y(a, "active"))) {
                            c = Dn(a, b, d);
                            En(a, b, c);
                            U.show(c);
                        }
                    }
                }
            }
        }
    };
    Yu.prototype.get = function () {
        var a = {
            method: "POST",
            Ba: v(this.k, this),
            K: {
                external_channel_id: this.g,
                session_token: N("channel_details_ajax")
            }
        };
        X("/channel_details_ajax", a);
    };
    Yu.prototype.k = function (a, b) {
        if (b.html) {
            this.e = b.html;
            if (this.b) {
                this.i();
            }
        }
    };
    var Zu = [];
    function $u(a, b, c) {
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
    var av = p;
    var bv = "";
    function cv(a) {
        a = a.match(/[\d]+/g);
        a.length = 3;
        return a.join(".");
    }
    if (navigator.plugins && navigator.plugins.length) {
        var dv = navigator.plugins["Shockwave Flash"];
        if (dv) {
            av = l;
            if (dv.description) {
                bv = cv(dv.description);
            }
        }
        if (navigator.plugins["Shockwave Flash 2.0"]) {
            av = l;
            bv = "2.0.0.11";
        }
    } else if (navigator.mimeTypes && navigator.mimeTypes.length) {
        var ev = navigator.mimeTypes["application/x-shockwave-flash"];
        if ((av = ev && ev.enabledPlugin)) {
            bv = cv(ev.enabledPlugin.description);
        }
    } else {
        try {
            var fv = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.7");
            var av = l;
            var bv = cv(fv.GetVariable("$version"));
        } catch (gv) {
            try {
                fv = new ActiveXObject("ShockwaveFlash.ShockwaveFlash.6");
                av = l;
                bv = "6.0.21";
            } catch (hv) {
                try {
                    fv = new ActiveXObject("ShockwaveFlash.ShockwaveFlash");
                    av = l;
                    bv = cv(fv.GetVariable("$version"));
                } catch (iv) {}
            }
        }
    }
    var jv = bv;
    function kv(a) {
        if ((a = a.exec(xc()))) {
            return a[1];
        } else {
            return "";
        }
    }
    var lv = (function () {
        if (Ph) {
            return kv(/Firefox\/([0-9.]+)/);
        }
        if (E || Bc) {
            return Oc;
        }
        if (Uh) {
            return kv(/Chrome\/([0-9.]+)/);
        }
        if (Vh) {
            return kv(/Version\/([0-9.]+)/);
        }
        if (Rh || Sh) {
            var a = /Version\/(\S+).*Mobile\/(\S+)/.exec(xc());
            if (a) {
                return a[1] + "." + a[2];
            }
        } else {
            if (Th) {
                if ((a = kv(/Android\s+([0-9.]+)/))) {
                    return a;
                } else {
                    return kv(/Version\/([0-9.]+)/);
                }
            }
            if (Qh) {
                return kv(/Camino\/([0-9.]+)/);
            }
        }
        return "";
    })();
    var mv = {};
    var nv = [];
    function ov() {
        nv.push(V("player-ad-start", pv));
    }
    function qv() {
        if (!(E ? zb(lv, "7") >= 0 && zb(jv, "9") >= 0 : Ph ? zb(lv, "3.5") >= 0 : Vh ? zb(lv, "5") >= 0 : Uh)) {
            U.hide("reportbug");
        }
    }
    function pv() {
        var a = F("movie_player");
        if (a && a.currentAdInformation) {
            a = a.currentAdInformation();
            if (a.adIds) {
                mv.ad_ids = a.adIds.join();
            }
            if (a.adSystems) {
                mv.ad_systems = a.adSystems.join();
            }
        }
    }
    function rv() {
        Em("ol");
        W("init");
        var a = L("PAGE_NAME");
        if (a) {
            W("init-" + a);
        }
        Km();
    }
    function sv(a) {
        if ((a = a || L("PAGE_NAME"))) {
            W("dispose-" + a);
        }
        W("dispose");
        tv = p;
    }
    var tv = p;
    function uv() {}
    function vv() {
        Jm(h);
        document.getElementById("content").className += " loading ";
        var a = document.getElementById("progress");
        if (!a) {
            a = document.createElement("div");
            a.id = "progress";
            a.innerHTML = "<dt><dd>";
            document.body.appendChild(a);
        }
        wv(60, 900);
        W("navigate");
    }
    function xv(a, b) {
        Em("start");
        var c = Gm(b.timing);
        Fm(h).info.srt = c;
        wv(90, 500);
        window.scroll(0, 0);
        c = document.getElementById("content");
        c.style.height = c.clientHeight + "px";
        yv();
        var c = L("PAGE_NAME");
        var d;
        for (d in le) {
            delete le[d];
        }
        if ((d = t("yt.www.watch.player.dispose"))) {
            d();
        }
        if ("swfcfg" in b) {
            x("ytplayer.config", b.swfcfg);
            if ((d = t("yt.www.watch.player.init"))) {
                d();
            }
        }
        sv(c);
    }
    function zv() {
        wv(101, 25);
        document.getElementById("content").style.height = "";
        rv();
    }
    function Av() {
        yv(l);
        Bv();
    }
    function Cv() {}
    function Bv() {
        var a = document.getElementById("progress");
        if (a) {
            var b = function () {
                a.parentNode.removeChild(a);
            };
            P(function () {
                a.className = "done";
                var c = a.style;
                c.transitionDuration = c.MozTransitionDuration = c.b = c.e = c.webkitTransitionDuration = "";
                P(b, 450);
            }, 500);
        }
    }
    function wv(a, b) {
        var c = b || 500;
        var d = document.getElementById("progress");
        if (d) {
            d.className = "";
            var e = d.style;
            e.transitionDuration = e.MozTransitionDuration = e.b = e.e = e.webkitTransitionDuration = c + "ms";
            P(function () {
                e.width = a + "%";
                P(function () {
                    d.className = "waiting";
                }, c);
            }, 0);
        }
    }
    function yv(a) {
        function b() {
            c.className = c.className.replace(" loading ", "");
        }
        var c = document.getElementById("content");
        if (a) {
            b();
        } else {
            P(b, 50);
        }
    }
    function Dv() {
        var a = dd(window);
        var b = fd(document);
        W("page-init", a, b);
    }
    function Ev() {
        we(Fv);
        Fv = P(function () {
            W("page-resize", dd(window));
        }, 200);
    }
    function Gv() {
        var a = fd(document);
        if (Math.abs(Hv - a.y) >= 50) {
            W("page-scroll", a);
        }
    }
    var Iv = [];
    var Fv = 0;
    var Hv = 0;
    var Jv;
    function Kv(a) {
        var b = H("feed-load-more-container");
        if (b && D(b, "scrolldetect")) {
            C(b, "scrolldetect");
        }
        var b = "yt-picker-" + a;
        var c = F(b + "-button");
        Lv(F(b + "-footer"), a, p, p, l);
        If(c);
    }
    function Lv(a, b, c, d, e) {
        if (!c) {
            if (Jv && Jv != a) {
                U.hide(Jv);
            }
            Jv = a;
            if (e) {
                U.show(a);
            } else {
                U.toggle(a);
            }
        }
        if (d) {
            H("yt-close", a).focus();
        } else {
            c = {};
            c["action_" + b] = 1;
            c.base_url = L("CURRENT_URL");
            X("/picker_ajax", {
                format: "JSON",
                method: "GET",
                M: c,
                C: v(Mv, n, a),
                onError: function () {
                    U.hide(a);
                }
            });
        }
    }
    function Mv(a, b, c) {
        if (!c || !c.html) {
            U.hide(a);
        } else {
            Q(a, "loaded", 1);
            a.innerHTML = c.html;
            Nv(a);
            If(a);
            H("yt-close", a).focus();
        }
    }
    function Nv(a, b) {
        var c = H("yt-picker-content", a);
        var d = ad(n, "yt-picker-section", c);
        z(d, v(Ov, n, Math.floor((b || c.offsetWidth) / 180)));
    }
    function Ov(a, b) {
        var c = ad(n, "yt-picker-item", b);
        var d = Math.ceil(c.length / a);
        var e;
        var f = document.createElement("div");
        for (var k = 0; k < a; k++) {
            e = document.createElement("div");
            e.className = "yt-picker-grid";
            for (var m = d * k; m < d * (k + 1); m++) {
                if (c[m]) {
                    e.appendChild(c[m]);
                }
            }
            if (e.children.length) {
                f.appendChild(e);
            }
        }
        b.innerHTML = f.innerHTML;
    }
    function Pv() {
        (function () {
            try {
                for (var a = this; a.parent != a;) {
                    if (a.frameElement.src == "$") {
                        g("odd");
                    }
                    a = a.parent;
                }
                if (a.frameElement != n) {
                    g("busted");
                }
            } catch (b) {
                document.write("--><plaintext style=display:none><!--");
                window.open("/", "_top");
                top.location = "/";
            }
        })();
    }
    function Qv(a) {
        if (a.responseText == "block") {
            Pv();
        }
    }
    if (window != window.top) {
        var Rv = document.referrer;
        if (window.parent != window.top) {
            Pv();
        } else {
            var Sv = sg(Rv);
            if (tg(Sv)) {
                Pv();
            } else {
                var Tv = sg(Rv);
                if (!ug(Tv)) {
                    uh(
                        "/roger_rabbit?" +
                            ("location=" +
                                encodeURIComponent(Rv) +
                                "&self=" +
                                encodeURIComponent(window.location.href) +
                                "&user_agent=" +
                                encodeURIComponent(navigator.userAgent)),
                        {
                            onComplete: Qv
                        }
                    );
                }
            }
        }
    }
    var Uv = [];
    function Vv(a) {
        this.b = a;
        a = n;
        a = Wv(this.b);
        a = jb("__%s__", "(" + a.join("|") + ")");
        this.g = RegExp(a, "g");
        this.e = {};
    }
    var Xv = /__([a-z]+(?:_[a-z]+)*)__/g;
    function Yv() {
        var a = F(F("pyv-afc-ads-template")).innerHTML;
        var a = a.replace(/^\s*(\x3c!--\s*)?/, "");
        var a = a.replace(/(\s*--\x3e)?\s*$/, "");
        return new Vv(a);
    }
    function Wv(a) {
        var b = [];
        var c = {};
        a.replace(Xv, function (a, e) {
            if (!(e in c)) {
                c[e] = l;
                b.push(e);
            }
        });
        return b;
    }
    function Zv(a) {
        var b = $v;
        var c = v(function (b, c) {
            return a[c] || this.e[c] || "";
        }, b);
        return b.b.replace(b.g, c);
    }
    var aw;
    var $v;
    var bw =
        "pyv-feed-item-headline-dest-url pyv-feed-item-thumb-dest-url pyv-shelf-headline-dest-url pyv-shelf-thumb-dest-url pyv-medium-shelf-headline-dest-url pyv-medium-shelf-thumb-dest-url".split(
            " "
        );
    var cw = "";
    var dw = 0;
    function ew(a, b, c, d) {
        var e = Ib(b.media_template_data, function (a) {
            return !!a.imageUrl;
        });
        if (e) {
            a = {
                video_id: e.videoId,
                ad_type: a,
                headline: ub(b.line1),
                image_url: e.imageUrl,
                description1: ub(b.line2),
                description2: ub(b.line3),
                channel_title: e.channelName
            };
            cw = ub(b.url);
            if (!kb(b.creative_view_url == n ? "" : String(b.creative_view_url))) {
                aw = ub(b.creative_view_url);
            }
            uh("/pyv?" + ng(a), {
                method: "GET",
                update: c,
                onComplete: d
            });
        }
    }
    function fw(a) {
        if (a.length == 0) {
            gw();
            if (L("PYV_TRACK_RELATED_CTR")) {
                hw("watch-related", p);
                hw("watch-channel-videos-panel", p);
            }
        } else {
            var b = F("watch-channel-videos-panel");
            if (b && !L("IS_BRANDED_WATCH")) {
                A(b, "yt-uix-expander-collapsed");
            }
            ew("watch_related", a[0], n, function (a) {
                a = vh(sh(a.responseXML), "html_content") || "";
                var b = F(window.pyv_related_box_id || "watch-related");
                if (b) {
                    if (b.innerHTML.indexOf(a) != 0) {
                        b.insertBefore(kd(a), b.firstChild);
                        if (L("PYV_TRACK_RELATED_CTR")) {
                            hw("watch-related", l);
                            hw("watch-channel-videos-panel", l);
                        }
                    }
                    if ((a = F("pyv-watch-related-dest-url"))) {
                        a.setAttribute("href", cw);
                    }
                    Dm(aw);
                }
            });
        }
    }
    function gw() {
        var a = G("related-video-featured");
        z(a, function (a) {
            U.show(a);
        });
    }
    function iw() {
        var a = G("related-video-featured");
        if (a.length == 2) {
            if (D(a[0], "related-video-featured-booster")) {
                U.show(a[1]);
            } else {
                U.show(a[0]);
            }
        } else {
            z(a, function (a) {
                U.show(a);
            });
        }
    }
    function jw(a) {
        z(a, function (a) {
            var c = a.media_template_data[0];
            a.line1 = ub(a.line1);
            a.line2 = ub(a.line2);
            a.line3 = ub(a.line3);
            a.url = ub(a.url);
            c.imageUrl = ub(c.imageUrl);
            c.channelName = ub(c.channelName);
            if (c.imageUrl && c.imageUrl.indexOf("/vi/") != -1) {
                c.imageUrl = c.imageUrl.replace(/default\.jpg/, "hqdefault.jpg");
                c.imageUrl = c.imageUrl.replace(/\/([1-9])\.jpg/, "/hq$1.jpg");
            }
            var d = a.duration / 1000;
            var c = Math.floor(d / 3600);
            var e = d % 3600;
            var d = Math.floor(e / 60);
            var e = e % 60;
            var c = c ? jb("%s:%s:%s", c.toString(), yb(d), yb(e)) : jb("%s:%s", d.toString(), yb(e));
            a.duration = c;
        });
    }
    function kw(a) {
        $v = Yv();
        var b = F("pyv-afc-client-ads");
        z(a, function (a) {
            var d = document.createElement("div");
            var e = a.media_template_data[0];
            d.innerHTML = Zv({
                title: a.line1,
                second_line: a.line2,
                third_line: a.line3,
                url: a.url,
                views: a.view_count,
                length_seconds: a.duration,
                video_id: e.videoId,
                channel_name: e.channelName,
                thumbnail_url: e.imageUrl
            });
            b.appendChild(d);
        });
    }
    function hw(a, b) {
        var c = F(a);
        if (c) {
            c = ad("li", "video-list-item", c);
            z(c, function (a, c) {
                var f = ad("a", n, a);
                z(f, function (a) {
                    var d = a.getAttribute("href");
                    if (d && unescape(d).match(/\/watch(\?|#!)v=/)) {
                        a.href = b ? a.href + ("&pvpos=" + c) : a.href + ("&pvnpos=" + c);
                    }
                });
            });
        }
    }
    function lw(a, b) {
        if (!a) {
            a = "";
        }
        if (!b) {
            b = p;
        }
        var c = F("watch-channel-brand-div");
        if (c) {
            cc(c, "collapsible", b);
        }
        if ((c = F("google_companion_ad_div"))) {
            c.innerHTML = a;
        }
        mw();
    }
    function nw(a, b) {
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
    function ow(a) {
        return !!a.match("/subscribe_widget.*render=video_wall_companion");
    }
    function pw(a) {
        a = a.replace(";dc_seed=", ";kmyd=watch-channel-brand-div;dc_seed=");
        var b = nw(a, 250);
        a = ow(a);
        lw(b, a);
    }
    function qw(a) {
        a = a.replace(";dc_seed=", ";kmyd=watch-longform-ad;dc_seed=");
        var b = nw(a, 60);
        a = ow(a);
        lw(b, a);
    }
    function rw(a, b) {
        var c = 250;
        if (a == "video") {
            c = 60;
        }
        var d = decodeURIComponent(b);
        lw(
            [
                '<iframe name="fw_ad" id="fw_ad" ',
                'width="300" height="' + c + '" ',
                'marginwidth="0" marginheight="0" hspace="0" vspace="0" frameborder="0" scrolling="no"></iframe>'
            ].join("")
        );
        var e = F("fw_ad");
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
                P(function () {
                    e.document.close();
                }, 7500);
            } else {
                e.document.close();
            }
        }
    }
    function mw() {
        W("watchads-adLoad");
    }
    function sw(a) {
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
    function tw() {}
    function uw() {
        mw();
    }
    var vw = n;
    var ww = n;
    var xw = n;
    x("yt.www.watch.ads.setAdId", function (a) {
        window.ad_debug = a;
    });
    x("yt.www.watch.ads.setCompanion", lw);
    x("yt.www.watch.ads.showForcedMpu", function (a) {
        var b = nw(a, 250);
        a = ow(a);
        lw(b, a);
    });
    x("yt.www.watch.ads.createGutSlot", function (a) {
        if (googletag) {
            vw = googletag.defineSlot(
                a,
                [
                    [300, 250],
                    [300, 60]
                ],
                "yt-gut-content"
            );
            vw.set("ad_type", "flash");
            vw.addService(googletag.companionAds());
            googletag.enableServices();
            a = vw.getSizes();
            ww = a[0];
            xw = a[1];
        }
    });
    x("yt.www.watch.ads.handleMoveGutCompanion", function () {
        var a = F("google_companion_ad_div");
        var b = F("yt-gut-content");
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
        mw();
    });
    x("yt.www.watch.ads.setGutSlotSizes", function (a, b) {
        if (vw) {
            var c = vw.getSizes();
            Mb(c);
            if (b) {
                c.push(ww);
            }
            if (a) {
                c.push(xw);
            }
        }
    });
    x("yt.www.watch.ads.handleSetCompanion", pw);
    x("yt.www.watch.ads.handleSetCompanionForInstream", qw);
    x("yt.www.watch.ads.handleSetCompanionForFreewheel", rw);
    x("yt.www.watch.ads.handleHideCompanion", lw);
    x("yt.www.watch.ads.handleHideCompanionForInstream", lw);
    x("yt.www.watch.ads.handleCloseMpuCompanion", lw);
    x("yt.www.watch.ads.handleSetAfvCompanionVars", sw);
    x("yt.www.watch.ads.handleShowAfvCompanionAdDiv", tw);
    x("yt.www.watch.ads.handleHideAfvInstreamCompanionAdDiv", uw);
    x("yt.www.watch.ads.AD_LOAD_TOPIC", "watchads-adLoad");
    x("yt.www.ads.pyv.pyvWatchAfcWithPpvCallback", function (a) {
        if (dw) {
            var b = w() - dw;
            Lm("pyv_watch_server_time", "rttms=" + b.toString(), h);
        }
        fw(a);
        if (a.length > 0) {
            iw();
        }
    });
    x("yt.www.ads.pyv.pyvWatchAfcCallback", fw);
    x("yt.www.ads.pyv.pyvSearchTopAfcCallback", function (a) {
        var b = F("pyv-top-ads");
        if (!a.length || !b) {
            U.setVisible("results", l);
        } else {
            jw(a);
            if (F("pyv-afc-ads-template")) {
                kw(a);
                if (b) {
                    U.setVisible(b, l);
                }
            }
            U.setVisible("results", l);
            Em("resultspostdclk");
        }
    });
    x("yt.www.ads.pyv.pyvHomeAfcCallback", function (a) {
        var b = "feed";
        var c = "feed-pyv-container";
        var d = F("medium-shelf-pyv-container");
        var e = F("shelf-pyv-container");
        if (F("feed-pyv-container")) {
            b = "feed";
            c = "feed-pyv-container";
        } else if (d) {
            b = "medium_shelf";
            c = "medium-shelf-pyv-container";
        } else if (e) {
            b = "shelf";
            c = "shelf-pyv-container";
        }
        var f = F(c);
        if (!f || a.length == 0) {
            if (b == "feed" || b == "shelf" || b == "medium_shelf") {
                qd(f);
                return;
            }
        }
        ew(b, a[0], f, function () {
            z(bw, function (a) {
                if ((a = document.getElementById(a))) {
                    a.setAttribute("href", cw);
                }
            });
            Ep(f);
            Dm(aw);
        });
    });
    x("yt.www.ads.pyv.showPpvOnWatch", gw);
    x("yt.www.ads.pyv.loadPyvIframe", function (a, b) {
        if (b) {
            dw = w();
        }
        var c = window.location.href;
        if (c.indexOf("#") == c.length - 1 && Dc) {
            window.location.hash = "#!";
        }
        var c = document.body;
        var d = Yc(c);
        var e = [];
        e.push("<!DOCTYPE html>");
        e.push("<html><head>", a, "</head><body>", "", "</body></html>");
        d = d.Cj("iframe", {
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
    });
    ue("pyv_related_box_id");
    x("setCompanion", pw);
    x("setInstreamCompanion", qw);
    x("setFreewheelCompanion", rw);
    x("closeInPageAdIframe", lw);
    x("hideInstreamCompanion", lw);
    x("closeMpuCompanion", lw);
    x("setAfvCompanionVars", sw);
    x("showAfvCompanionAdDiv", tw);
    x("hideAfvInstreamCompanionAdDiv", uw);
    window.onload = function () {
        rv();
    };
    window.onunload = function () {
        sv();
    };
    window.onerror = function (a, b, c) {
        if (!tv) {
            var d = document.getElementsByTagName("script");
            var e = p;
            for (var f = 0, k = d.length; f < k; f++) {
                if (d[f].src.indexOf("/debug-") > 0) {
                    e = l;
                    break;
                }
            }
            if (e) {
                Dm(
                    "/js_204?" +
                        ("error=" +
                            encodeURIComponent(a) +
                            "&script=" +
                            encodeURIComponent(b) +
                            "&linenumber=" +
                            encodeURIComponent("" + c) +
                            "&url=" +
                            encodeURIComponent(window.location.href))
                );
                tv = l;
            }
        }
    };
    window.yt = window.yt || {};
    x("_gel", F);
    x("_hasclass", D);
    x("_addclass", A);
    x("_removeclass", C);
    x("_toggleclass", dc);
    x("_showdiv", U.show);
    x("_hidediv", U.hide);
    x("_togglediv", U.toggle);
    x("_ajax", ph);
    x("yt.style.show", U.show);
    x("yt.style.hide", U.hide);
    x("goog.bind", v);
    x("goog.dom.getElementsByTagNameAndClass", function (a, b, c) {
        return ad(a, b, c);
    });
    x("goog.dom.getFirstElementChild", sd);
    x("goog.array.forEach", z);
    x("goog.array.indexOf", Db);
    x("goog.array.contains", Lb);
    x("yt.dom.hasAncestor", Ne);
    x("yt.setConfig", re);
    x("yt.getConfig", L);
    x("yt.setAjaxToken", te);
    x("yt.registerGlobal", ue);
    x("yt.setTimeout", P);
    x("yt.setInterval", ve);
    x("yt.clearTimeout", we);
    x("yt.clearInterval", xe);
    x("yt.setMsg", ye);
    x("yt.setGoogMsg", function (a) {
        se(oe, arguments);
    });
    x("yt.getMsg", ze);
    x("yt.events.listen", S);
    x("yt.events.unlisten", cf);
    x("yt.events.stopPropagation", ef);
    x("yt.events.preventDefault", function (a) {
        a = a || window.event;
        a.returnValue = p;
        if (a.preventDefault) {
            a.preventDefault();
        }
        return p;
    });
    x("yt.events.getTarget", df);
    x("yt.events.clear", function () {
        for (var a in We) {
            $e(a);
        }
    });
    x("yt.events.Event", Ue);
    Ue.prototype.preventDefault = Ue.prototype.preventDefault;
    Ue.prototype.stopPropagation = Ue.prototype.stopPropagation;
    x("yt.pubsub.subscribe", V);
    x("yt.pubsub.unsubscribeByKey", Rg);
    x("yt.pubsub.publish", W);
    V("init", function () {
        Iv.push(S(window, "resize", Ev));
        Iv.push(S(window, "scroll", Gv));
        of.getInstance();
        var a = window.devicePixelRatio > 1;
        if (tf(0, wf.Pf) != a) {
            uf(wf.Pf, a);
            vf();
        }
        P(Dv, 0);
    });
    V("dispose", Ji);
    V("init", Ji);
    x("yt.uix.FormInput.selectOnChangeActionIE", function (a) {
        Tn.getInstance().ib(a);
    });
    V("init", function () {
        Vn();
    });
    x("goog.i18n.bidi.isRtlText", ae);
    x("goog.i18n.bidi.setDirAttribute", function (a, b) {
        var c = b.value;
        var d = "";
        if (ae(c)) {
            d = "rtl";
        } else if (!ae(c)) {
            d = "ltr";
        }
        b.dir = d;
    });
    x("yt.style.toggle", U.toggle);
    x("yt.style.setDisplayed", U.ja);
    x("yt.style.isDisplayed", U.ra);
    x("yt.style.setVisible", U.setVisible);
    x("yt.net.ajax.sendRequest", uh);
    x("yt.net.ajax.getRootNode", sh);
    x("yt.net.ajax.getNodeValue", vh);
    x("yt.net.delayed.register", Bh);
    x("yt.net.delayed.load", Dh);
    x("yt.net.delayed.markAsLoaded", function (a) {
        if (a in zh) {
            Ah[a] = l;
        }
    });
    x("yt.net.scriptloader.load", Eh);
    x("yt.net.styleloader.load", Gh);
    x("goog.dom.forms.getFormDataString", Sd);
    x("yt.uri.buildQueryData", ng);
    x("yt.uri.appendQueryData", og);
    x("yt.www.feedback.init", ov);
    x("yt.www.feedback.start", function (a, b, c, d) {
        try {
            c = (c || "59") + "";
            if (b) {
                qc(mv, b);
            }
            var e = L("SESSION_INDEX");
            try {
                var f = Hp();
                if (f && f.pauseVideo) {
                    f.pauseVideo();
                }
                var k = Ag.getInstance();
                mv.flashVersion = k.getVersion().join(".");
                if (f) {
                    mv.playback_id = f.getVideoData().cpn;
                }
            } catch (m) {}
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
            $u(a, mv);
            return p;
        } catch (q) {
            return l;
        }
    });
    x("yt.www.feedback.startHelp", function (a, b, c, d, e) {
        $u({
            productId: (c || "59") + "",
            flow: "help",
            helpCenterPath: d || "/youtube",
            helpCenterContext: e,
            anchor: a,
            locale: b,
            showHelpCenterLink: l
        });
    });
    x("yt.www.feedback.displayLink", qv);
    V("init", ov);
    V("init", qv);
    V("dispose", function () {
        Rg(nv);
        nv = [];
    });
    x("yt.net.cookies.set", lf);
    x("yt.net.cookies.get", mf);
    x("yt.net.cookies.remove", nf);
    x("yt.window.redirect", np);
    x("yt.window.popup", function (a, b) {
        return !op(a, b);
    });
    V("init", function () {
        if (L("SBOX_JS_URL")) {
            var a = t("yt.www.masthead.searchbox.init");
            if (a) {
                a();
            } else {
                Eh(L("SBOX_JS_URL"), function () {
                    t("yt.www.masthead.searchbox.init")();
                });
            }
        }
    });
    V("init", function () {
        if (L("SAFETY_MODE_PENDING")) {
            Kv("safetymode");
        }
    });
    V("init", function () {
        Ko.getInstance().Md();
        uq.getInstance().Md();
    });
    jn(ln);
    jn(qn);
    jn(An);
    jn(Hn);
    jn(In);
    jn(Pn);
    jn(Qn);
    jn(Tn);
    jn(Wn);
    jn(Yn);
    jn(uo);
    jn(Ao);
    jn(Bo);
    jn(Co);
    jn(uq);
    jn(Ko);
    jn(Zo);
    jn(lp);
    jn(pp);
    jn(Ro);
    x("yt.player.update", Am);
    x("yt.player.embed", zm);
    x("yt.flash.embed", Ig);
    x("yt.flash.dismissFlashUpgradePromo", function () {
        of.getInstance();
        uf(wf.Qf, l);
        vf();
    });
    x("yt.www.watch.activity.getTimeSinceActive", au);
    x("yt.www.watch.activity.setTimestamp", $t);
    x("yt.www.watch.player.handleEndPreview", function (a) {
        var b = F("watch-checkout-offers");
        if (b) {
            W("ypc-init-purchase-for-container", b, a);
        }
    });
    x("yt.www.watch.player.openPopup", function (a, b, c) {
        op("/tv?v=" + a, {
            width: b,
            height: c,
            resizable: l,
            location: p,
            statusbar: p,
            menubar: p,
            scrollbars: p,
            toolbar: p
        });
    });
    x("yt.www.watch.activity.init", Xt);
    x("yt.www.watch.player.seekTo", function () {});
    x("yt.www.watch.player.play", function () {});
    x("yt.www.watch.player.saveResumeOffset", function (a) {
        var b = Hp();
        if (b) {
            if (a) {
                re("RESUME_COOKIE_NAME", a);
            }
            a = L("VIDEO_ID");
            var c = b.getDuration();
            var b = Math.floor(b.getCurrentTime());
            if (c == 0 || b <= 120 || b + 120 >= c) {
                Tu(a);
            } else {
                Su(a, Math.floor(b));
            }
        }
    });
    x("checkCurrentVideo", function (a, b, c) {
        var d = L("VIDEO_ID");
        if (
            d &&
            d != a &&
            (a = c
                ? c
                : qg(window.location.href, {
                      v: a,
                      list: b
                  }))
        ) {
            np(a);
        }
    });
    x("trackAnnotationsEvent", function (a, b, c) {
        var d = L("ANALYTICS_ANNOTATIONS_TRACKER");
        window._gaq.push(function () {
            d._trackEvent(a, b, c);
        });
    });
    x("reportTimingMaps", function (a, b) {
        for (var c in a) {
            Em(c, a[c]);
        }
        for (var d in b) {
            c = d;
            var e = b[d];
            Fm(h).info[c] = e;
        }
        Km();
    });
    x("yt.history.enable", function (a, b) {
        var c = ch(b);
        c.setEnabled.call(c, l, a);
    });
    x("yt.history.disable", function () {
        var a = ch();
        a.setEnabled.call(a, p);
    });
    x("yt.www.lists.addto.toggleMenu", function (a, b) {
        var c = Ro.getInstance();
        var d = Y(c);
        var e = F("shared-addto-menu");
        if (b) {
            var f = H("addto-menu", e);
            To(c, a);
            zt = C(a, d);
            if (!xt) {
                xt = f.innerHTML;
            }
            c = R(e, "video-ids");
            d = R(a, "video-ids");
            if (At) {
                A(e, "lightweight-panel");
            }
            if (D(a, "flip")) {
                A(e, "flip");
            }
            if (d && c != d) {
                Q(e, "video-ids", d);
                f.innerHTML = xt;
                new Bt(a);
            }
        } else {
            if (zt) {
                A(a, d);
            }
            C(e, "flip");
        }
    });
    x("yt.www.lists.data.addto.saveToWatchLater", function (a, b) {
        Bs(a, b, function () {});
    });
    x("yt.www.lists.addtowatchlater.init", vr);
    V("init", vr);
    V("dispose", function () {
        en("addto-watch-later-button", wr);
        en("addto-watch-later-button-success", xr);
        en("addto-watch-later-button-sign-in", yr);
        $e(tr);
        tr = [];
    });
    x("yt.www.watch.actions.report", function () {
        if (!lt()) {
            var a = 0;
            var b = Hp();
            if (b && b.pauseVideo) {
                b.pauseVideo();
                a = b.getCurrentTime();
            }
            a = Math.floor(a);
            b = Math.floor(a / 60);
            X("/watch_ajax", {
                method: "GET",
                M: {
                    action_get_report_video_component: 1,
                    video_id: L("VIDEO_ID"),
                    t_mins: b,
                    t_secs: a - b * 60
                },
                C: function (a, b) {
                    F("report-video-content").innerHTML = b.report_html;
                    uo.getInstance().show(F("report-video-content"));
                    t("yt.www.report.reportvideo.init")();
                },
                onError: qt
            });
        }
    });
    x("yt.www.watch.actions.flag", function (a, b) {
        var c = a || F("watch-flag");
        if (vt(c) && !lt()) {
            ot();
            var d = 0;
            var e = Hp();
            if (e && e.pauseVideo) {
                e.pauseVideo();
                d = e.getCurrentTime();
            }
            d = Math.floor(d);
            e = Math.floor(d / 60);
            d = {
                action_get_flag_video_component: 1,
                video_id: L("VIDEO_ID"),
                t_mins: e,
                t_secs: d - e * 60
            };
            if (b) {
                d.from_dislike = 1;
            }
            X("/watch_ajax", {
                format: "XML",
                method: "GET",
                M: d,
                C: function (a, b) {
                    pt(b.html_content);
                    ct(
                        function () {
                            nt();
                        },
                        function () {
                            c.disabled = l;
                        }
                    );
                },
                onError: qt
            });
        }
    });
    x("yt.www.watch.actions.hide", function () {
        nt();
    });
    x("yt.www.watch.actions.like", function () {
        nt();
        var a = it() == 0;
        kt(a ? 2 : 0);
    });
    x("yt.www.watch.actions.share", function (a, b) {
        if (vt(a)) {
            tt(b);
        }
    });
    x("yt.www.watch.actions.shareWithPlaylist", function () {
        tt();
    });
    x("yt.www.watch.actions.addto", function (a) {
        if (vt(a) && !lt()) {
            ot();
            a = F("watch-actions-addto");
            var b = L("VIDEO_ID");
            if (ht) {
                ht.dispose();
            }
            ht = new Cr(a, b, function () {
                mt("watch-actions-addto");
            });
        }
    });
    x("yt.www.watch.actions.stats", function (a) {
        if (vt(a)) {
            ot();
            X("/insight_ajax", {
                format: "XML",
                method: "GET",
                M: {
                    action_get_statistics_and_data: 1,
                    v: L("VIDEO_ID")
                },
                C: function (a, c) {
                    pt(c.html_content);
                    $s();
                },
                onError: qt
            });
        }
    });
    x("yt.www.watch.actions.unlike", function () {
        nt();
        var a = it() == 1;
        kt(a ? 2 : 1);
    });
    x("yt.www.watch.actions.transcript", function (a) {
        if (vt(a)) {
            ot();
            t("yt.www.watch.transcript.open")(function () {
                U.hide("watch-actions-loading");
                mt("watch-actions-transcript");
            });
        }
    });
    x("yt.www.comments.init", function () {
        var a = parseInt(L("WATCH7_DELAYED_COMMENTS"), 10);
        if (a) {
            P(Pq, a);
        } else {
            Qq();
        }
    });
    x("yt.www.comments.initForm", Oq);
    x("yt.dom.datasets.get", R);
    x("yt.dom.datasets.set", Q);
    ue(
        "checkCurrentVideo",
        "trackAnnotationsEvent",
        "shareVideoFromFlash",
        "setCompanion",
        "setInstreamCompanion",
        "setFreewheelCompanion",
        "closeInPageAdIframe",
        "hideInstreamCompanion",
        "closeMpuCompanion",
        "setAfvCompanionVars",
        "showAfvCompanionAdDiv",
        "hideAfvInstreamCompanionAdDiv",
        "showGutCompanion"
    );
    x("yt.www.picker.load", function (a) {
        var b = R(a, "picker-key");
        var c = R(a, "picker-position");
        var d = "yt-picker-" + b + "-" + c;
        if ((c = F(d))) {
            a = R(a, "button-menu-id") == d;
            d = R(c, "loaded");
            Lv(c, b, !!a, !!d);
        }
    });
    x("yt.www.picker.displayLang", function () {
        Kv("language");
    });
    x("yt.www.picker.applyGrid", Nv);
    V("init", function () {
        var a = parseInt(L("WATCH7_DELAYED_GUIDE"), 10);
        if (a) {
            P(hs, a);
        } else {
            is();
        }
        var a = L("GUIDE_SELECTED_ITEM");
        var b = n;
        var c = H("guide-item-selected", br);
        if (c) {
            b = R(c, "channel-id") || "";
        }
        if (b != a) {
            if (b) {
                C(c, "guide-item-selected");
            }
            if (a && (a = Sr(a))) {
                A(a, "guide-item-selected");
            }
        }
    });
    V("dispose", function () {
        $e(cs);
        cs = [];
        $e(hr);
        hr = [];
        Rg(Qr);
    });
    x("yt.www.guide.collections.onCollectionPickerShown", function () {
        var a = zo();
        var b = H("subscription-picker", a);
        H("collection-name-input", b).value = n;
        a = R(b, "collection-id");
        jr(b);
        sr(b, l);
        var c = H("subscription-picker-list-container", b);
        c.innerHTML = "";
        X("/subscription_ajax?action_list_subscriptions=1", {
            method: "POST",
            K: {
                session_token: N("subscription_ajax"),
                collection_id: a
            },
            C: function (a, e) {
                jr(b);
                c.innerHTML = e.response.html_content;
            },
            onError: lr(b)
        });
    });
    V("init", function () {
        if ((Qt = F("masthead-appbar"))) {
            Rt = F("header");
            St = F("masthead-positioner");
            Vt.push(V("masthead-mastfeedr-toggle", Tt));
        }
    });
    V("dispose", function () {
        $e(Ut);
        Ut = [];
        Rg(Vt);
        Vt = [];
        St = Rt = Qt = n;
    });
    x("yt.www.search.init", function () {
        Au.getInstance().init();
    });
    Au.getInstance().enable();
    V("init", function () {
        up = L("THUMB_DELAY_LOAD_BUFFER") || 0;
        xp.push(V("page-init", yp));
        xp.push(V("page-resize", Ap));
        xp.push(V("page-scroll", Cp));
    });
    x("yt.www.thumbnaildelayload.classifyAndLoadVisibleImages", zp);
    V("init", function () {
        for (var a = 0; a < document.forms.length; a++) {
            var b = p;
            for (var c = 0; c < Uv.length; c++) {
                if (document.forms[a].name == Uv[c]) {
                    b = l;
                }
            }
            c = document.forms[a];
            if (c.method.toLowerCase() == "post" && b == p) {
                var b = p;
                for (var d = 0; d < c.elements.length; d++) {
                    if (c.elements[d].name == L("XSRF_FIELD_NAME")) {
                        b = l;
                    }
                }
                if (!b) {
                    b = h;
                    b = L("XSRF_TOKEN");
                    d = document.createElement("input");
                    d.setAttribute("name", L("XSRF_FIELD_NAME"));
                    d.setAttribute("type", "hidden");
                    d.setAttribute("value", b);
                    c.appendChild(d);
                }
            }
        }
    });
    x("yt.www.masthead.performSearch", function (a, b) {
        var c = F("masthead-search");
        var d = R(b, a) || "";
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
            var e = F("search-btn");
            var f = e.innerHTML;
            var k = R(e, a) || "";
            e.innerHTML = c;
            Q(e, a, d);
            b.innerHTML = f;
            Q(b, a, k);
        }
        return p;
    });
    x("yt.www.masthead.dismissGAPlusMessage", function () {
        var a = mf("FML", "").split(",");
        var b = new Date();
        var b = Math.round(b.getTime() / 1000);
        var c = "";
        var c = a.length != 2 ? "1," + b : parseInt(a[0], 10) + 1 + "," + b;
        lf("FML", c, 315360000);
    });
    x("yt.www.masthead.dismissPostLinkingMessage", function () {
        nf("FML");
    });
    x("yt.www.masthead.dismissCookieAlert", function () {
        Lm("GC_OK", h, h);
        of.getInstance();
        uf(wf.Aj, l);
        vf();
        U.hide(F("google-cookie-alert"));
        C(document.body, "footer-cookie-alert");
    });
    x("yt.www.masthead.dismissChannels4Notification", function () {
        of.getInstance();
        uf(wf.zj, l);
        vf();
    });
    x("yt.www.masthead.toggleExpandedMasthead", function () {
        var a = F("masthead-expanded");
        U.hc(a);
        W("masthead-mastfeedr-toggle");
        U.ja("masthead-expanded-menu", l);
        U.ja("masthead-expanded-acct-sw-container", p);
        var b = F("yt-masthead-dropdown");
        if (b) {
            dc(b, "reversed");
        }
        if (!Mt) {
            C(F("masthead-expanded-container"), "accountswitch");
        }
        if (!R(a, "loaded")) {
            if ((b = F("masthead-expanded-menu-gaia-photo")) && !b.src) {
                b.src = R(b, "src");
            }
            X("/playlist_bar_ajax", {
                M: {
                    action_get_playlists_masthead: 1,
                    feature: "mhee"
                },
                format: "JSON",
                Qc: l,
                C: function (b, d) {
                    F("masthead-expanded-lists-container").innerHTML = d.html;
                    Q(a, "loaded", "true");
                    var e = F("yt-masthead-multilogin");
                    if (!R(e, "loaded")) {
                        var f = d.delegate_accounts;
                        if (f) {
                            var k = F("yt-masthead-multilogin-channel-switcher-item");
                            z(f, function (a) {
                                a = kd(a);
                                e.insertBefore(a, k);
                            });
                            Q(e, "loaded", "true");
                        }
                    }
                }
            });
        }
    });
    x("yt.www.masthead.accountswitch.init", function (a) {
        Mt = a;
    });
    x("yt.www.masthead.accountswitch.toggle", function () {
        U.hc("masthead-expanded-acct-sw-container");
        var a = F("masthead-expanded-container");
        var b = F("masthead-expanded-acct-sw-container");
        if (U.ra(b)) {
            b.style.top = a.offsetTop + "px";
            if (E && Qc("7") && !Qc("8")) {
                b.style.top = a.offsetTop - (b.offsetTop - a.offsetTop) + "px";
            }
            b = F("masthead-expanded-menu-acct-sw-list");
            if (b.offsetHeight < a.offsetHeight) {
                b.style.height = a.offsetHeight - 11 + "px";
            }
            var c = F("masthead-expanded-acct-sw-iframe");
            if (!c) {
                var d = F("masthead-expanded-menu-acct-sw-list");
                var c = gd("iframe", {
                    id: "masthead-expanded-acct-sw-iframe",
                    frameborder: 0,
                    src: 'javascript:""'
                });
                nd(c, d);
            }
            c.style.height = b.offsetHeight - 11 + "px";
            if (!Mt) {
                A(a, "accountswitch");
            }
        } else if (!Mt) {
            C(a, "accountswitch");
        }
    });
    V("init", function () {
        if (L("SANDBAR_ENABLED")) {
            ku();
        }
    });
    x("yt.www.ads.MastheadAd", sq);
    sq.prototype.autoCollapsePremiumYva = sq.prototype.Bj;
    sq.prototype.collapse_ad = sq.prototype.Nj;
    sq.prototype.expand_ad = sq.prototype.Oj;
    sq.prototype.userCollapsePremiumYva = sq.prototype.ve;
    sq.prototype.userExpandPremiumYva = sq.prototype.Jj;
    sq.prototype.userUnexpandPremiumYva = sq.prototype.Kj;
    x("yt.www.home.ads.workaroundIE", function (a) {
        if (!As && zs) {
            As = l;
            P(function () {
                a.focus();
            }, 0);
        }
    });
    x("yt.www.home.ads.workaroundLoad", function () {
        zs = l;
    });
    x("yt.www.home.ads.workaroundReset", function () {
        As = p;
    });
    x("yt.www.home.ads.writeAdsContentToIframe", function (a, b) {
        var c = F(a).contentDocument || F(a).contentWindow.document;
        c.open();
        c.write("<!DOCTYPE html><html><head></head><body>" + b + "</body></html>");
        if (!E) {
            c.close();
        }
    });
    x("yt.www.channelcard.show", function (a, b) {
        var c;
        var d;
        var e = R(b, "id");
        z(Zu, function (a) {
            if (!d && a.g == e) {
                d = a.target;
            }
            if (!c && a.target == b) {
                c = a;
            }
        });
        if (!c) {
            c = new Yu(a, 0, d);
            Zu.push(c);
        }
        c.show();
    });
    x("yt.www.channelcard.config", {
        "card-action": "yt.www.channelcard.show",
        "card-class": "yt-channel-card",
        "card-delay-show": 200,
        "card-delegate-show": l,
        orientation: "vertical",
        position: "topright"
    });
    x("yt.tracking.doubleclick.trackActivity", function (a, b, c) {
        a =
            (document.location.protocol == "https:" ? "https://" : "http://") +
            "fls.doubleclick.net/activityi;src=" +
            mb(L("DBLCLK_ADVERTISER_ID")) +
            ";type=" +
            mb(a) +
            ";cat=" +
            mb(b);
        if (c && !c.ord) {
            a += ";ord=1";
        }
        for (var d in c) {
            a += ";" + mb(d) + "=" + mb(c[d]);
        }
        a += ";num=" + w();
        c = document.createElement("iframe");
        c.src = a;
        c.style.display = "none";
        document.body.appendChild(c);
    });
    x("yt.tracking.track", function (a, b, c) {
        Lm(a, b, c);
    });
    x("yt.tracking.resolution", function () {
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
        a = ng(a);
        Dm("/gen_204?" + a, h);
    });
    x("yt.tracking.shareList", function (a, b, c, d, e) {
        Mm(
            a,
            {
                list: b,
                v: c
            },
            d,
            e
        );
    });
    x("yt.tracking.shareVideo", Nm);
    x("yt.tracking.shareUrl", function (a, b, c, d) {
        Mm(
            a,
            {
                url: b
            },
            c,
            d
        );
    });
    x("yt.analytics.urchinTracker", function () {});
    x("yt.analytics.trackEvent", De);
    x("yt.timing.report", Hm);
    x("yt.timing.maybeReport", Km);
    x("yt.www.subscription.autoaction.continueAction", function (a, b, c, d) {
        W("subscription-subscribe", a, {
            itemType: b,
            itemId: c,
            offersUrl: d
        });
    });
    V("init", function () {
        V("subscription-subscribe", Bu);
        V("subscription-unsubscribe", Du);
        V("subscription-batch-subscribe", Fu);
        V("subscription-batch-unsubscribe", Hu);
        V("subscription-pref-email", Iu);
        V("subscription-pref-uploads", Ku);
        V("subscription-prefs", Ou);
        V("subscription-batch-pref-email", Lu);
        V("subscription-batch-pref-uploads", Nu);
        V("ypc-purchase-success", Pu);
        V("ypc-subscription-cancel-success", Qu);
    });
    V("init", function () {
        ep.push(V("subscription-show-pref-overlay", hp));
    });
    V("dispose", function () {
        Rg(ep);
        ep = [];
        $e(fp);
        fp = [];
    });
    x("yt.www.account.FeedPrivacyDialog.init", function () {
        Jp.push(V("SHOW-FEED-PRIVACY-COMMENT-DIALOG", Pp));
        Jp.push(V("SHOW-FEED-PRIVACY-FAVORITE-DIALOG", Rp));
        Jp.push(V("SHOW-FEED-PRIVACY-LIKE-DIALOG", Qp));
        Jp.push(V("SHOW-FEED-PRIVACY-ADD-TO-PLAYLIST-DIALOG", Sp));
        Jp.push(V("SHOW-FEED-PRIVACY-SUBSCRIBE-DIALOG", Op));
    });
    x("yt.www.account.IdentityPromptDialog.init", function () {
        Xp(Yp).open(
            "identity-prompt",
            "/identity_prompt_ajax",
            "identity_prompt_ajax",
            l,
            l,
            h,
            L("IDENTITY_PROMPT_NEXT_URL", document.location.href),
            l
        );
    });
    x("yt.www.account.Lightbox.init", function () {
        new Zp();
    });
    x("yt.www.account.Lightbox.show", function () {
        new Zp(l);
    });
    x("yt.www.account.linkgplusloader.init", iq);
    x("yt.www.account.linkgplusloader.dispose", function () {
        Rg(hq);
        $e(eq);
        eq = [];
        aq = p;
    });
    x("yt.www.account.linkgplusloader.show", function () {
        iq();
        jq();
        kq(n);
    });
    V("init", function () {
        if (L("YPC_LOADER_ENABLED")) {
            for (var a = 0; a < Uu.length; a++) {
                if (H(Uu[a])) {
                    Wu();
                    break;
                }
            }
            V("ypc-delayedloader-load", Wu);
        }
    });
    ue("yt", "goog", "_gel", "googleapisv0", "_hasclass", "_addclass", "_removeclass", "_showdiv", "_hidediv", "_ajax");
    x("yt.www.masthead.extended.redirectWithNewParam", function (a, b) {
        var c;
        var d;
        var e;
        c = window.location.href;
        c = c.split("#");
        d = c.length == 2 ? "#" + c[1] : "";
        c = c[0];
        e = lg(c);
        e[b] = a;
        e["persist_" + b] = "1";
        c = c.split("?");
        c = c[0];
        np(c, e, d);
    });
    x("yt.www.insight.setOptOut", Zs);
    x("yt.www.user.unblockUserLinkByExternalId", function (a, b) {
        if (!confirm(ze("UNBLOCK_USER"))) {
            return p;
        }
        X("/link_ajax?action_unblock_user=1", {
            format: "XML",
            method: "POST",
            lc: L("BLOCK_USER_AJAX_XSRF") + "&uid=" + a,
            C: function () {
                if (b) {
                    window.location.reload();
                }
            }
        });
        return l;
    });
    x("yt.www.user.blockUserLinkByExternalId", function (a, b) {
        if (!confirm(ze("BLOCK_USER"))) {
            return p;
        }
        X("/link_ajax?action_block_user=1", {
            format: "XML",
            method: "POST",
            lc: L("BLOCK_USER_AJAX_XSRF") + "&uid=" + a,
            C: function () {
                if (b) {
                    window.location.reload();
                }
            }
        });
        return l;
    });
    V("init", function () {
        if (L("YOODLE_IS_ANIMATED")) {
            new Nt(L("YOODLE_ANIMATION_FRAMES"), L("YOODLE_ANIMATION_DURATION"), L("YOODLE_ANIMATION_DELAY"));
        }
    });
    V("init", function () {
        if (L("UNIVERSAL_HOVERCARDS")) {
            hb("card", {
                callback: function () {
                    var a = t("gapi.config.update");
                    if (a) {
                        a("card/source", "youtube");
                    }
                    if ((a = t("gapi.card.watch"))) {
                        a();
                    }
                },
                config: {
                    iframes: {
                        card: {
                            url: L("GOOGLEPLUS_HOST") + "/:session_prefix:_/hovercard/internalcard?p=36"
                        }
                    }
                },
                h: L("GAPI_HINT_PARAMS")
            });
        }
    });
    var yw = window.ytspf || {};
    if (yw.enabled) {
        yw.config = yw.config || {};
        var zw = yw.config;
        var Aw = {
            "nolink-class": "spf-nolink",
            "navigate-started-callback": uv,
            "navigate-history-callback": vv,
            "navigate-received-callback": xv,
            "navigate-processed-callback": zv
        };
        var Bw;
        for (Bw in Aw) {
            zw[Bw] = Aw[Bw];
        }
        K.init(yw.config);
        V("init", Av);
        V("dispose", Cv);
    }
})();
