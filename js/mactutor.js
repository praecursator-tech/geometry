(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GeometryMacTutor = api;
    }
}(typeof window !== 'undefined' ? window : globalThis, function () {
    const curves = [
  {
    "id": "Astroid",
    "name": "Astroid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Astroid/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{2/3} + y^{2/3} = a^{2/3}"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = a \\cos^{3}(t), y = a \\sin^{3}(t)"
        ]
      }
    ]
  },
  {
    "id": "Bicorn",
    "name": "Bicorn",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Bicorn/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{2}(a^{2} - x^{2}) = (x^{2} + 2ay - a^{2})^{2}"
        ]
      }
    ]
  },
  {
    "id": "Cardioid",
    "name": "Cardioid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cardioid/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2} - 2ax)^{2} = 4a^{2}(x^{2} + y^{2})"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 2a(1 + \\cos( \\theta ))"
        ]
      }
    ]
  },
  {
    "id": "Cartesian",
    "name": "Cartesian Oval",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cartesian/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "((1 - m^{2})(x^{2} + y^{2}) + 2m^{2}cx + a^{2} - m^{2}c^{2})^{2} = 4a^{2}(x^{2} + y^{2})"
        ]
      }
    ]
  },
  {
    "id": "Cassinian",
    "name": "Cassinian Ovals",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cassinian/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2})^{2} - 2a^{2}(x^{2} - y^{2}) + a^{4} - c^{4} = 0"
        ]
      }
    ]
  },
  {
    "id": "Catenary",
    "name": "Catenary",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Catenary/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = a \\cosh(x/a)"
        ]
      }
    ]
  },
  {
    "id": "Cayleys",
    "name": "Cayley's Sextic",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cayleys/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "4(x^{2} + y^{2} - ax)^{3} = 27a^{2}(x^{2} + y^{2})^{2}"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 4a \\cos^{3}( \\theta /3)"
        ]
      }
    ]
  },
  {
    "id": "Circle",
    "name": "Circle",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Circle/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{2} + y^{2} = a^{2}"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = a \\cos(t), y = a \\sin(t)"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a"
        ]
      }
    ]
  },
  {
    "id": "Cissoid",
    "name": "Cissoid of Diocles",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cissoid/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{2} = x^{3}/(2a - x)"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 2a \\tan( \\theta )\\sin( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Cochleoid",
    "name": "Cochleoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cochleoid/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\sin( \\theta )/ \\theta"
        ]
      }
    ]
  },
  {
    "id": "Conchoid",
    "name": "Conchoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Conchoid/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x - b)^{2}(x^{2} + y^{2}) - a^{2}x^{2} = 0"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a + b \\sec( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Conchoidsl",
    "name": "Conchoid of de Sluze",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Conchoidsl/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "a(x + a)(x^{2} + y^{2}) = k^{2}x^{2}"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "a(r \\cos( \\theta ) + a) = k^{2}\\cos^{2}( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Cycloid",
    "name": "Cycloid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Cycloid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = at - h \\sin(t), y = a - h \\cos(t)"
        ]
      }
    ]
  },
  {
    "id": "Devils",
    "name": "Devil's Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Devils/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{4} - x^{4} + a y^{2} + b x^{2} = 0"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = √[(25 - 24\\tan^{2}( \\theta ))/(1 - \\tan^{2}( \\theta ))]"
        ]
      }
    ]
  },
  {
    "id": "Double",
    "name": "Double Folium",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Double/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2})^{2} = 4axy^{2}"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 4a \\cos \\theta  \\sin^{2} \\theta"
        ]
      }
    ]
  },
  {
    "id": "Durers",
    "name": "Durer's Shell Curves",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Durers/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + xy + ax - b^{2})^{2} = (b^{2} - x^{2})(x - y + a)^{2}"
        ]
      }
    ]
  },
  {
    "id": "Eight",
    "name": "Figure Eight Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Eight/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{4} = a^{2}(x^{2}-y^{2})"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{2} = a^{2}\\cos(2 \\theta )\\sec^{4}( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Ellipse",
    "name": "Ellipse",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Ellipse/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{2}/a^{2} + y^{2}/b^{2} = 1"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = a \\cos(t), y = b \\sin(t)"
        ]
      }
    ]
  },
  {
    "id": "Epicycloid",
    "name": "Epicycloid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Epicycloid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = (a + b) \\cos(t) - b \\cos((a/b + 1)t), y = (a + b) \\sin(t) - b \\sin((a/b + 1)t)"
        ]
      }
    ]
  },
  {
    "id": "Epitrochoid",
    "name": "Epitrochoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Epitrochoid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = (a + b) \\cos(t) - c \\cos((a/b + 1)t), y = (a + b) \\sin(t) - c \\sin((a/b + 1)t)"
        ]
      }
    ]
  },
  {
    "id": "Equiangular",
    "name": "Equiangular Spiral",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Equiangular/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\exp( \\theta  \\cot b)"
        ]
      }
    ]
  },
  {
    "id": "Fermats",
    "name": "Fermat's Spiral",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Fermats/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{2} = a^{2} \\theta"
        ]
      }
    ]
  },
  {
    "id": "Folium",
    "name": "Folium",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Folium/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2})(y^{2} + x(x + b)) = 4axy^{2}"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = -b \\cos \\theta  + 4a \\cos \\theta  \\sin^{2} \\theta"
        ]
      }
    ]
  },
  {
    "id": "Foliumd",
    "name": "Folium of Descartes",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Foliumd/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{3} + y^{3} = 3axy"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = 3at/(1 + t^{3}), y = 3at^{2}/(1 + t^{3})"
        ]
      }
    ]
  },
  {
    "id": "Freeths",
    "name": "Freeth's Nephroid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Freeths/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a(1 + 2\\sin( \\theta /2))"
        ]
      }
    ]
  },
  {
    "id": "Frequency",
    "name": "Frequency Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Frequency/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = √(2π) \\exp(-x^{2}/2)"
        ]
      }
    ]
  },
  {
    "id": "Hyperbola",
    "name": "Hyperbola",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Hyperbola/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "x^{2}/a^{2} - y^{2}/b^{2} = 1"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = a \\sec(t), y = b \\tan(t)"
        ]
      }
    ]
  },
  {
    "id": "Hyperbolic",
    "name": "Hyperbolic Spiral",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Hyperbolic/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a/ \\theta"
        ]
      }
    ]
  },
  {
    "id": "Hypocycloid",
    "name": "Hypocycloid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Hypocycloid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = (a - b) \\cos(t) + b \\cos((a/b - 1)t), y = (a - b) \\sin(t) - b \\sin((a/b - 1)t)"
        ]
      }
    ]
  },
  {
    "id": "Hypotrochoid",
    "name": "Hypotrochoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Hypotrochoid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = (a - b) \\cos(t) + c \\cos((a/b -1)t), y = (a - b) \\sin(t) - c \\sin((a/b -1)t)"
        ]
      }
    ]
  },
  {
    "id": "Involute",
    "name": "Involute of a Circle",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Involute/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = a(\\cos(t) + t \\sin(t)), y = a(\\sin(t) - t \\cos(t))"
        ]
      }
    ]
  },
  {
    "id": "Kampyle",
    "name": "Kampyle of Eudoxus",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Kampyle/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "a^{2}x^{4} = b^{4}(x^{2} + y^{2})"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = b^{2}/(a \\cos^{2}( \\theta ))"
        ]
      }
    ]
  },
  {
    "id": "Kappa",
    "name": "Kappa Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Kappa/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{2}(x^{2} + y^{2}) = a^{2}x^{2}"
        ]
      }
    ]
  },
  {
    "id": "Lame",
    "name": "Lame Curves",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Lame/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x/a)^{n} + (y/b)^{n} = 1"
        ]
      }
    ]
  },
  {
    "id": "Lemniscate",
    "name": "Lemniscate of Bernoulli",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Lemniscate/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2})^{2} = a^{2}(x^{2} - y^{2})"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{2} = a^{2}\\cos(2 \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Limacon",
    "name": "Limacon of Pascal",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Limacon/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2} - 2ax)^{2} = b^{2}(x^{2} + y^{2})"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = b + 2a \\cos( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Lissajous",
    "name": "Lissajous Curves",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Lissajous/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = a \\sin(nt + c), y = b \\sin(t)"
        ]
      }
    ]
  },
  {
    "id": "Lituus",
    "name": "Lituus",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Lituus/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{2} = a^{2}/ \\theta"
        ]
      }
    ]
  },
  {
    "id": "Neiles",
    "name": "Neile's Semi-cubical Parabola",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Neiles/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{3} = a x^{2}"
        ]
      }
    ]
  },
  {
    "id": "Nephroid",
    "name": "Nephroid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Nephroid/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = a(3\\cos(t) - \\cos(3t)), y = a(3\\sin(t) - \\sin(3t))"
        ]
      }
    ]
  },
  {
    "id": "Newtons",
    "name": "Newton's Diverging Parabolas",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Newtons/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "ay^{2} = x(x^{2} - 2bx + c), a > 0"
        ]
      }
    ]
  },
  {
    "id": "Parabola",
    "name": "Parabola",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Parabola/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = ax^{2} + bx + c"
        ]
      }
    ]
  },
  {
    "id": "Pearls",
    "name": "Pearls of Sluze",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Pearls/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{n} = k(a - x)^{p}x^{m}"
        ]
      }
    ]
  },
  {
    "id": "Pearshaped",
    "name": "Pear-shaped Quartic",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Pearshaped/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "b^{2}y^{2} = x^{3}(a-x)"
        ]
      }
    ]
  },
  {
    "id": "Plateau",
    "name": "Plateau Curves",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Plateau/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = a\\Large\\frac{ \\sin(m + n)t}{\\sin(m - n)t}",
          "y = 2a\\Large\\frac{ \\sin(mt) sin(nt)}{\\sin(m - n)t}"
        ]
      }
    ]
  },
  {
    "id": "Pursuit",
    "name": "Pursuit Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Pursuit/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = cx^{2} - \\log(x)"
        ]
      }
    ]
  },
  {
    "id": "Quadratrix",
    "name": "Quadratrix of Hippias",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Quadratrix/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = x \\cot(πx/2a)"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 2a \\theta /(π\\sin( \\theta ))"
        ]
      }
    ]
  },
  {
    "id": "Rhodonea",
    "name": "Rhodonea Curves",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Rhodonea/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\sin(k \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Right",
    "name": "Right Strophoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Right/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{2} = x^{2}(a - x)/(a + x)"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\cos(2 \\theta )/\\cos( \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Serpentine",
    "name": "Serpentine",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Serpentine/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x^{2}y + aby - a^{2}x = 0, ab > 0"
        ]
      }
    ]
  },
  {
    "id": "Sinusoidal",
    "name": "Sinusoidal Spirals",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Sinusoidal/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{p} = a^{p} \\cos(p \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Spiral",
    "name": "Spiral of Archimedes",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Spiral/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\theta"
        ]
      }
    ]
  },
  {
    "id": "Spiric",
    "name": "Spiric Sections",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Spiric/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(r^{2} - a^{2} + c^{2} + x^{2} + y^{2})^{2} = 4r^{2}(x^{2} + c^{2})"
        ]
      }
    ]
  },
  {
    "id": "Straight",
    "name": "Straight Line",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Straight/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y = mx + c"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = at + b, y = ct +d"
        ]
      }
    ]
  },
  {
    "id": "Talbots",
    "name": "Talbot's Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Talbots/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = (a^{2} + f^{2}\\sin^{2}(t))\\cos(t)/a, y = (a^{2} - 2f^{2} + f^{2}\\sin^{2}(t))\\sin(t)/b"
        ]
      }
    ]
  },
  {
    "id": "Tractrix",
    "name": "Tractrix",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Tractrix/",
    "equations": [
      {
        "label": "Équation cartésienne paramétrique",
        "family": "parametric",
        "tex": [
          "x = 1/\\cosh(t), y = t - \\tanh(t)"
        ]
      }
    ]
  },
  {
    "id": "Tricuspoid",
    "name": "Tricuspoid",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Tricuspoid/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2}+12ax + 9a^{2})^{2} = 4a(2x + 3a)^{3}"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = a(2\\cos(t) + \\cos(2t)), y = a(2\\sin(t) - \\sin(2t))"
        ]
      }
    ]
  },
  {
    "id": "Trident",
    "name": "Trident of Newton",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Trident/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "xy = cx^{3} + dx^{2} + ex + f"
        ]
      }
    ]
  },
  {
    "id": "Trifolium",
    "name": "Trifolium",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Trifolium/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "(x^{2} + y^{2})(y^{2} + x(x + a)) = 4axy^{2}"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = a \\cos \\theta  (4\\sin^{2} \\theta  - 1)"
        ]
      }
    ]
  },
  {
    "id": "Trisectrix",
    "name": "Trisectrix of Maclaurin",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Trisectrix/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y^{2}(a + x) = x^{2}(3a - x)"
        ]
      },
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r = 2a \\sin(3 \\theta )/\\sin(2 \\theta )"
        ]
      }
    ]
  },
  {
    "id": "Tschirnhaus",
    "name": "Tschirnhaus's Cubic",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Tschirnhaus/",
    "equations": [
      {
        "label": "Aucune équation affichée",
        "family": "other",
        "tex": []
      }
    ]
  },
  {
    "id": "Watts",
    "name": "Watt's Curve",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Watts/",
    "equations": [
      {
        "label": "Équation polaire",
        "family": "polar",
        "tex": [
          "r^{2} = b^{2} - [a \\sin( \\theta ) ± √(c^{2} - a^{2}\\cos^{2}( \\theta ))]^{2}"
        ]
      }
    ]
  },
  {
    "id": "Witch",
    "name": "Witch of Agnesi",
    "url": "https://mathshistory.st-andrews.ac.uk/Curves/Witch/",
    "equations": [
      {
        "label": "Équation cartésienne",
        "family": "cartesian",
        "tex": [
          "y(x^{2} + a^{2}) = a^{3}"
        ]
      },
      {
        "label": "Forme paramétrique",
        "family": "parametric",
        "tex": [
          "x = at, y = a/(1 + t^{2})"
        ]
      }
    ]
  }
];
    const families = [
  {
    "id": "cartesian",
    "label": "Cartésiennes",
    "icon": "x",
    "color": "#2563eb"
  },
  {
    "id": "parametric",
    "label": "Paramétriques",
    "icon": "t",
    "color": "#059669"
  },
  {
    "id": "polar",
    "label": "Polaires",
    "icon": "θ",
    "color": "#7c3aed"
  },
  {
    "id": "other",
    "label": "Autres",
    "icon": "•",
    "color": "#64748b"
  }
];
    const source = {
  "name": "MacTutor History of Mathematics",
  "url": "https://mathshistory.st-andrews.ac.uk/Curves/",
  "copyrightUrl": "https://mathshistory.st-andrews.ac.uk/Miscellaneous/copyright/",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
};
    const stats = {
  "curves": 63,
  "equationBlocks": 87,
  "expressions": 88
};
    return { curves, families, source, stats };
}));
