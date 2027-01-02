(function (root, factory) {
    const catalog = root && root.GeometryMacTutor
        ? root.GeometryMacTutor
        : (typeof require === 'function' ? require('./mactutor.js') : null);
    const api = factory(catalog);
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GeometryMacTutorModels = api;
    }
    const registry = root && root.GeometryModels
        ? root.GeometryModels
        : (typeof require === 'function' ? require('./models.js') : null);
    if (registry && registry.registerModels) {
        registry.registerModels(api.models);
    }
}(typeof window !== 'undefined' ? window : globalThis, function (catalog) {
    const TAU = 2 * Math.PI;

    function param(name, label, value, min, max, step = 0.1, integer = false) {
        return { name, label, value, min, max, step, integer };
    }

    function paramA(value = 1, min = 0.1, max = 5) {
        return param('a', 'a', value, min, max);
    }

    function paramB(value = 1, min = 0.1, max = 5) {
        return param('b', 'b', value, min, max);
    }

    function paramRange(value = 5, min = 1, max = 20) {
        return param('range', 'Plage', value, min, max, 1);
    }

    function paramTurns(value = 1, max = 4) {
        return param('turns', 'Tours', value, 0.5, max, 0.5);
    }

    function withRange(parameters, value = 5, min = 1, max = 20) {
        return parameters.concat(paramRange(value, min, max));
    }

    function point(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) {
            return null;
        }
        return { x, y };
    }

    function polarPoint(radius, theta) {
        return point(radius * Math.cos(theta), radius * Math.sin(theta));
    }

    function signedPower(value, power) {
        return Math.sign(value) * Math.pow(Math.abs(value), power);
    }

    function realPower(value, power) {
        if (value === 0) {
            return power < 0 ? NaN : 0;
        }
        if (value < 0 && !Number.isInteger(power)) {
            return NaN;
        }
        return Math.pow(value, power);
    }

    function sampleParametric(resolve, resolution, start = 0, end = TAU) {
        const points = [];
        const count = Math.max(32, Math.floor(resolution));
        for (let index = 0; index <= count; index += 1) {
            const t = start + (end - start) * index / count;
            try {
                const value = resolve(t);
                points.push(value ? point(value.x, value.y) : null);
            } catch {
                points.push(null);
            }
        }
        return points;
    }

    function samplePolar(resolve, resolution, start = 0, end = TAU) {
        const points = [];
        const count = Math.max(32, Math.floor(resolution));
        for (let index = 0; index <= count; index += 1) {
            const theta = start + (end - start) * index / count;
            try {
                points.push(polarPoint(resolve(theta), theta));
            } catch {
                points.push(null);
            }
        }
        return points;
    }

    function sampleCartesian(resolve, resolution, start, end) {
        const points = [];
        const count = Math.max(32, Math.floor(resolution));
        for (let index = 0; index <= count; index += 1) {
            const x = start + (end - start) * index / count;
            try {
                points.push(point(x, resolve(x)));
            } catch {
                points.push(null);
            }
        }
        return points;
    }

    function sampleImplicitAtRange(equation, resolution, range) {
        const size = Math.max(40, Math.min(100, Math.floor(resolution / 6)));
        const coordinates = Array.from({ length: size + 1 }, (_, index) => -range + 2 * range * index / size);
        const grid = coordinates.map(y => coordinates.map(x => {
            try {
                const value = equation(x, y);
                return Number.isFinite(value) ? value : NaN;
            } catch {
                return NaN;
            }
        }));
        const points = [];
        const addSegment = (first, second) => {
            if (Math.hypot(first.x - second.x, first.y - second.y) < 1e-8) {
                return;
            }
            points.push(point(first.x, first.y), point(second.x, second.y), null);
        };
        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const corners = [
                    { x: coordinates[x], y: coordinates[y], value: grid[y][x] },
                    { x: coordinates[x + 1], y: coordinates[y], value: grid[y][x + 1] },
                    { x: coordinates[x + 1], y: coordinates[y + 1], value: grid[y + 1][x + 1] },
                    { x: coordinates[x], y: coordinates[y + 1], value: grid[y + 1][x] }
                ];
                const intersections = [];
                for (let edge = 0; edge < 4; edge += 1) {
                    const first = corners[edge];
                    const second = corners[(edge + 1) % 4];
                    if (!Number.isFinite(first.value) || !Number.isFinite(second.value)) {
                        continue;
                    }
                    const firstInside = first.value <= 0;
                    const secondInside = second.value <= 0;
                    if (firstInside === secondInside) {
                        continue;
                    }
                    const denominator = first.value - second.value;
                    const ratio = Math.abs(denominator) < 1e-12 ? 0.5 : first.value / denominator;
                    intersections.push({
                        x: first.x + (second.x - first.x) * ratio,
                        y: first.y + (second.y - first.y) * ratio
                    });
                }
                for (let index = 0; index + 1 < intersections.length; index += 2) {
                    addSegment(intersections[index], intersections[index + 1]);
                }
            }
        }
        return points;
    }

    function sampleImplicit(equation, resolution, range) {
        const factors = [1, 0.5, 0.25, 0.125, 0.0625, 2, 4, 8];
        let fallback = [];
        for (const factor of factors) {
            const points = sampleImplicitAtRange(equation, resolution, range * factor);
            if (points.some(Boolean)) {
                return points;
            }
            if (!fallback.length) {
                fallback = points;
            }
        }
        return fallback;
    }

    function parametricSpec(parameters, formula, resolve, options = {}) {
        return {
            variable: 't',
            parameters,
            formula,
            sample(values, resolution) {
                const start = options.start ? options.start(values) : 0;
                const end = options.end
                    ? options.end(values)
                    : (values.turns ? values.turns * TAU : TAU);
                return sampleParametric(t => resolve(t, values), resolution, start, end);
            }
        };
    }

    function polarSpec(parameters, formula, resolve, options = {}) {
        return {
            variable: 'θ',
            parameters,
            formula,
            sample(values, resolution) {
                const start = options.start ? options.start(values) : 0;
                const end = options.end
                    ? options.end(values)
                    : (values.turns ? values.turns * TAU : TAU);
                return samplePolar(theta => resolve(theta, values), resolution, start, end);
            }
        };
    }

    function cartesianSpec(parameters, formula, resolve, options = {}) {
        return {
            variable: 'x',
            parameters,
            formula,
            sample(values, resolution) {
                const start = options.start ? options.start(values) : -values.range;
                const end = options.end ? options.end(values) : values.range;
                return sampleCartesian(x => resolve(x, values), resolution, start, end);
            }
        };
    }

    function implicitSpec(parameters, formula, equation) {
        return {
            variable: 'x, y',
            parameters,
            formula,
            sample(values, resolution) {
                return sampleImplicit((x, y) => equation(x, y, values), resolution, values.range);
            }
        };
    }

    const specs = {
        Astroid: parametricSpec(
            [paramA()],
            'x = a cos³(t), y = a sin³(t)',
            (t, values) => ({
                x: values.a * Math.cos(t) ** 3,
                y: values.a * Math.sin(t) ** 3
            })
        ),
        Bicorn: implicitSpec(
            withRange([paramA()], 5),
            'y²(a² − x²) = (x² + 2ay − a²)²',
            (x, y, values) => y * y * (values.a ** 2 - x * x)
                - (x * x + 2 * values.a * y - values.a ** 2) ** 2
        ),
        Cardioid: polarSpec(
            [paramA()],
            'r = 2a(1 + cos θ)',
            (theta, values) => 2 * values.a * (1 + Math.cos(theta))
        ),
        Cartesian: implicitSpec(
            withRange([
                paramA(),
                param('m', 'm', 0.5, 0.1, 0.9),
                param('c', 'c', 1, 0.1, 3)
            ], 5),
            'Cartesian oval',
            (x, y, values) => {
                const middle = (1 - values.m ** 2) * (x * x + y * y)
                    + 2 * values.m ** 2 * values.c * x
                    + values.a ** 2 - values.m ** 2 * values.c ** 2;
                return middle ** 2 - 4 * values.a ** 2 * (x * x + y * y);
            }
        ),
        Cassinian: implicitSpec(
            withRange([
                paramA(1, 0.1, 4),
                param('c', 'c', 0.5, 0.1, 2)
            ], 4),
            '(x² + y²)² − 2a²(x² − y²) + a⁴ − c⁴ = 0',
            (x, y, values) => (x * x + y * y) ** 2
                - 2 * values.a ** 2 * (x * x - y * y)
                + values.a ** 4 - values.c ** 4
        ),
        Catenary: cartesianSpec(
            [paramA(), paramRange()],
            'y = a cosh(x/a)',
            (x, values) => values.a * Math.cosh(x / values.a)
        ),
        Cayleys: implicitSpec(
            withRange([paramA()], 5),
            '4(x² + y² − ax)³ = 27a²(x² + y²)²',
            (x, y, values) => 4 * (x * x + y * y - values.a * x) ** 3
                - 27 * values.a ** 2 * (x * x + y * y) ** 2
        ),
        Circle: parametricSpec(
            [paramA()],
            'x = a cos(t), y = a sin(t)',
            (t, values) => ({ x: values.a * Math.cos(t), y: values.a * Math.sin(t) })
        ),
        Cissoid: implicitSpec(
            withRange([paramA()], 4),
            'y² = x³/(2a − x)',
            (x, y, values) => y * y * (2 * values.a - x) - x ** 3
        ),
        Cochleoid: polarSpec(
            [paramA()],
            'r = a sin(θ)/θ',
            (theta, values) => Math.abs(theta) < 1e-9 ? values.a : values.a * Math.sin(theta) / theta,
            { start: () => -Math.PI, end: () => Math.PI }
        ),
        Conchoid: implicitSpec(
            withRange([paramA(), paramB()], 6),
            '(x − b)²(x² + y²) = a²x²',
            (x, y, values) => (x - values.b) ** 2 * (x * x + y * y) - values.a ** 2 * x * x
        ),
        Conchoidsl: implicitSpec(
            withRange([
                paramA(),
                param('k', 'k', 1, 0.1, 3)
            ], 6),
            'a(x + a)(x² + y²) = k²x²',
            (x, y, values) => values.a * (x + values.a) * (x * x + y * y) - values.k ** 2 * x * x
        ),
        Cycloid: parametricSpec(
            [paramA(), param('h', 'h', 1, 0.1, 3), paramTurns()],
            'x = at − h sin(t), y = a − h cos(t)',
            (t, values) => ({
                x: values.a * t - values.h * Math.sin(t),
                y: values.a - values.h * Math.cos(t)
            })
        ),
        Devils: implicitSpec(
            withRange([paramA(), paramB()], 4),
            'y⁴ − x⁴ + ay² + bx² = 0',
            (x, y, values) => y ** 4 - x ** 4 + values.a * y * y + values.b * x * x
        ),
        Double: polarSpec(
            [paramA()],
            'r = 4a cos(θ) sin²(θ)',
            (theta, values) => 4 * values.a * Math.cos(theta) * Math.sin(theta) ** 2
        ),
        Durers: implicitSpec(
            withRange([paramA(), paramB()], 5),
            'Durer’s shell curves',
            (x, y, values) => (x * x + x * y + values.a * x - values.b ** 2) ** 2
                - (values.b ** 2 - x * x) * (x - y + values.a) ** 2
        ),
        Eight: implicitSpec(
            withRange([paramA()], 3),
            'x⁴ = a²(x² − y²)',
            (x, y, values) => x ** 4 - values.a ** 2 * (x * x - y * y)
        ),
        Ellipse: parametricSpec(
            [paramA(), paramB()],
            'x = a cos(t), y = b sin(t)',
            (t, values) => ({ x: values.a * Math.cos(t), y: values.b * Math.sin(t) })
        ),
        Epicycloid: parametricSpec(
            [paramA(2, 0.5, 5), paramB(1, 0.2, 3), paramTurns()],
            'Epicycloid',
            (t, values) => {
                const ratio = values.a / values.b + 1;
                return {
                    x: (values.a + values.b) * Math.cos(t) - values.b * Math.cos(ratio * t),
                    y: (values.a + values.b) * Math.sin(t) - values.b * Math.sin(ratio * t)
                };
            }
        ),
        Epitrochoid: parametricSpec(
            [paramA(2, 0.5, 5), paramB(1, 0.2, 3), param('c', 'c', 1.5, 0.1, 3), paramTurns()],
            'Epitrochoid',
            (t, values) => {
                const ratio = values.a / values.b + 1;
                return {
                    x: (values.a + values.b) * Math.cos(t) - values.c * Math.cos(ratio * t),
                    y: (values.a + values.b) * Math.sin(t) - values.c * Math.sin(ratio * t)
                };
            }
        ),
        Equiangular: polarSpec(
            [paramA(), param('b', 'b', 1, 0.2, 1.4, 0.05), paramTurns(2)],
            'r = a exp(θ cot b)',
            (theta, values) => values.a * Math.exp(theta / Math.tan(values.b)),
            { end: values => values.turns * Math.PI }
        ),
        Fermats: polarSpec(
            [paramA(), paramTurns()],
            'r² = a²θ',
            (theta, values) => values.a * Math.sqrt(Math.max(0, theta))
        ),
        Folium: polarSpec(
            [paramA(), paramB()],
            'r = −b cos(θ) + 4a cos(θ) sin²(θ)',
            (theta, values) => -values.b * Math.cos(theta)
                + 4 * values.a * Math.cos(theta) * Math.sin(theta) ** 2
        ),
        Foliumd: parametricSpec(
            [paramA(), paramRange(5, 1, 20)],
            'x = 3at/(1 + t³), y = 3at²/(1 + t³)',
            (t, values) => {
                const denominator = 1 + t ** 3;
                return {
                    x: 3 * values.a * t / denominator,
                    y: 3 * values.a * t * t / denominator
                };
            },
            { start: values => -values.range, end: values => values.range }
        ),
        Freeths: polarSpec(
            [paramA()],
            'r = a(1 + 2 sin(θ/2))',
            (theta, values) => values.a * (1 + 2 * Math.sin(theta / 2)),
            { end: () => 4 * Math.PI }
        ),
        Frequency: cartesianSpec(
            [paramA(), paramRange()],
            'y = a√(2π) exp(−x²/2)',
            (x, values) => values.a * Math.sqrt(2 * Math.PI) * Math.exp(-x * x / 2)
        ),
        Hyperbola: implicitSpec(
            withRange([paramA(), paramB()], 5),
            'x²/a² − y²/b² = 1',
            (x, y, values) => x * x / values.a ** 2 - y * y / values.b ** 2 - 1
        ),
        Hyperbolic: polarSpec(
            [paramA(), paramTurns()],
            'r = a/θ',
            (theta, values) => values.a / theta,
            { start: () => 0.05 }
        ),
        Hypocycloid: parametricSpec(
            [paramA(3, 0.5, 6), paramB(1, 0.2, 3), paramTurns()],
            'Hypocycloid',
            (t, values) => {
                const ratio = values.a / values.b - 1;
                return {
                    x: (values.a - values.b) * Math.cos(t) + values.b * Math.cos(ratio * t),
                    y: (values.a - values.b) * Math.sin(t) - values.b * Math.sin(ratio * t)
                };
            }
        ),
        Hypotrochoid: parametricSpec(
            [paramA(3, 0.5, 6), paramB(1, 0.2, 3), param('c', 'c', 1.5, 0.1, 3), paramTurns()],
            'Hypotrochoid',
            (t, values) => {
                const ratio = values.a / values.b - 1;
                return {
                    x: (values.a - values.b) * Math.cos(t) + values.c * Math.cos(ratio * t),
                    y: (values.a - values.b) * Math.sin(t) - values.c * Math.sin(ratio * t)
                };
            }
        ),
        Involute: parametricSpec(
            [paramA(), paramTurns(2, 6)],
            'x = a(cos(t) + t sin(t)), y = a(sin(t) − t cos(t))',
            (t, values) => ({
                x: values.a * (Math.cos(t) + t * Math.sin(t)),
                y: values.a * (Math.sin(t) - t * Math.cos(t))
            })
        ),
        Kampyle: implicitSpec(
            withRange([paramA(), paramB()], 5),
            'a²x⁴ = b⁴(x² + y²)',
            (x, y, values) => values.a ** 2 * x ** 4 - values.b ** 4 * (x * x + y * y)
        ),
        Kappa: implicitSpec(
            withRange([paramA()], 4),
            'y²(x² + y²) = a²x²',
            (x, y, values) => y * y * (x * x + y * y) - values.a ** 2 * x * x
        ),
        Lame: parametricSpec(
            [paramA(), paramB(), param('n', 'n', 2, 0.5, 8, 0.5)],
            '(x/a)ⁿ + (y/b)ⁿ = 1',
            (t, values) => ({
                x: values.a * signedPower(Math.cos(t), 2 / values.n),
                y: values.b * signedPower(Math.sin(t), 2 / values.n)
            })
        ),
        Lemniscate: polarSpec(
            [paramA()],
            'r² = a² cos(2θ)',
            (theta, values) => {
                const cosine = Math.cos(2 * theta);
                return cosine < 0 ? NaN : values.a * Math.sqrt(cosine);
            }
        ),
        Limacon: polarSpec(
            [paramA(), paramB()],
            'r = b + 2a cos(θ)',
            (theta, values) => values.b + 2 * values.a * Math.cos(theta)
        ),
        Lissajous: parametricSpec(
            [
                paramA(),
                paramB(),
                param('n', 'n', 2, 0.5, 8, 0.5),
                param('c', 'c', 0, -Math.PI, Math.PI, 0.1),
                paramTurns()
            ],
            'x = a sin(nt + c), y = b sin(t)',
            (t, values) => ({
                x: values.a * Math.sin(values.n * t + values.c),
                y: values.b * Math.sin(t)
            })
        ),
        Lituus: polarSpec(
            [paramA(), paramTurns()],
            'r² = a²/θ',
            (theta, values) => values.a / Math.sqrt(theta),
            { start: () => 0.05 }
        ),
        Neiles: cartesianSpec(
            [paramA(), paramRange()],
            'y³ = ax²',
            (x, values) => signedPower(values.a * x * x, 1 / 3)
        ),
        Nephroid: parametricSpec(
            [paramA()],
            'x = a(3cos(t) − cos(3t)), y = a(3sin(t) − sin(3t))',
            (t, values) => ({
                x: values.a * (3 * Math.cos(t) - Math.cos(3 * t)),
                y: values.a * (3 * Math.sin(t) - Math.sin(3 * t))
            })
        ),
        Newtons: implicitSpec(
            withRange([
                paramA(),
                paramB(),
                param('c', 'c', 1, -3, 3)
            ], 5),
            'ay² = x(x² − 2bx + c)',
            (x, y, values) => values.a * y * y - x * (x * x - 2 * values.b * x + values.c)
        ),
        Parabola: cartesianSpec(
            [
                paramA(),
                param('b', 'b', 0, -3, 3),
                param('c', 'c', 0, -3, 3),
                paramRange()
            ],
            'y = ax² + bx + c',
            (x, values) => values.a * x * x + values.b * x + values.c
        ),
        Pearls: cartesianSpec(
            withRange([
                param('a', 'a', 2, 0.5, 5),
                param('k', 'k', 1, 0.1, 3),
                param('n', 'n', 2, 1, 4, 1, true),
                param('p', 'p', 2, 1, 4, 1, true),
                param('m', 'm', 1, 1, 4, 1, true)
            ], 4),
            'yⁿ = k(a − x)ᵖxᵐ',
            (x, values) => {
                const base = values.k * realPower(values.a - x, values.p) * realPower(x, values.m);
                if (!Number.isFinite(base) || base < 0) {
                    return NaN;
                }
                return signedPower(base, 1 / values.n);
            }
        ),
        Pearshaped: implicitSpec(
            withRange([param('a', 'a', 2, 0.5, 5), paramB()], 4),
            'b²y² = x³(a − x)',
            (x, y, values) => values.b ** 2 * y * y - x ** 3 * (values.a - x)
        ),
        Plateau: parametricSpec(
            [
                paramA(),
                param('m', 'm', 2, 0.5, 6, 0.5),
                param('n', 'n', 1, 0.5, 6, 0.5),
                paramTurns()
            ],
            'Plateau curves',
            (t, values) => {
                const denominator = Math.sin((values.m - values.n) * t);
                if (Math.abs(denominator) < 1e-8) {
                    return { x: NaN, y: NaN };
                }
                return {
                    x: values.a * Math.sin((values.m + values.n) * t) / denominator,
                    y: 2 * values.a * Math.sin(values.m * t) * Math.sin(values.n * t) / denominator
                };
            },
            { start: () => 0.001 }
        ),
        Pursuit: cartesianSpec(
            [param('c', 'c', 0.1, -2, 2), paramRange(5, 1, 20)],
            'y = cx² − log(x)',
            (x, values) => values.c * x * x - Math.log(x),
            { start: () => 0.05 }
        ),
        Quadratrix: cartesianSpec(
            [paramA(), paramRange()],
            'y = x cot(πx/2a)',
            (x, values) => Math.abs(x) < 1e-8
                ? 2 * values.a / Math.PI
                : x / Math.tan(Math.PI * x / (2 * values.a))
        ),
        Rhodonea: polarSpec(
            [paramA(), param('k', 'k', 3, 0.5, 12, 0.5), paramTurns()],
            'r = a sin(kθ)',
            (theta, values) => values.a * Math.sin(values.k * theta)
        ),
        Right: implicitSpec(
            withRange([paramA()], 4),
            'y² = x²(a − x)/(a + x)',
            (x, y, values) => y * y * (values.a + x) - x * x * (values.a - x)
        ),
        Serpentine: cartesianSpec(
            withRange([paramA(), paramB()], 5),
            'x²y + aby − a²x = 0',
            (x, values) => values.a ** 2 * x / (x * x + values.a * values.b)
        ),
        Sinusoidal: polarSpec(
            [paramA(), param('p', 'p', 2, 0.5, 4, 0.5), paramTurns()],
            'rᵖ = aᵖ cos(pθ)',
            (theta, values) => {
                const cosine = Math.cos(values.p * theta);
                return cosine < 0 ? NaN : values.a * Math.pow(cosine, 1 / values.p);
            }
        ),
        Spiral: polarSpec(
            [paramA(), paramTurns()],
            'r = aθ',
            (theta, values) => values.a * theta
        ),
        Spiric: implicitSpec(
            withRange([
                paramA(),
                param('c', 'c', 1, 0.1, 2),
                param('r', 'r', 2, 0.5, 4)
            ], 6),
            'Spiric sections',
            (x, y, values) => {
                const middle = values.r ** 2 - values.a ** 2 + values.c ** 2 + x * x + y * y;
                return middle ** 2 - 4 * values.r ** 2 * (x * x + values.c ** 2);
            }
        ),
        Straight: cartesianSpec(
            [
                param('m', 'm', 1, -3, 3),
                param('c', 'c', 0, -3, 3),
                paramRange()
            ],
            'y = mx + c',
            (x, values) => values.m * x + values.c
        ),
        Talbots: parametricSpec(
            [paramA(2, 0.5, 5), paramB(2, 0.5, 5), param('f', 'f', 1, 0.1, 3)],
            'Talbot’s curve',
            (t, values) => ({
                x: (values.a ** 2 + values.f ** 2 * Math.sin(t) ** 2) * Math.cos(t) / values.a,
                y: (values.a ** 2 - 2 * values.f ** 2 + values.f ** 2 * Math.sin(t) ** 2) * Math.sin(t) / values.b
            })
        ),
        Tractrix: parametricSpec(
            [paramA(), paramRange(3, 1, 6)],
            'x = a/cosh(t), y = a(t − tanh(t))',
            (t, values) => ({
                x: values.a / Math.cosh(t),
                y: values.a * (t - Math.tanh(t))
            }),
            { start: values => -values.range, end: values => values.range }
        ),
        Tricuspoid: parametricSpec(
            [paramA()],
            'x = a(2cos(t) + cos(2t)), y = a(2sin(t) − sin(2t))',
            (t, values) => ({
                x: values.a * (2 * Math.cos(t) + Math.cos(2 * t)),
                y: values.a * (2 * Math.sin(t) - Math.sin(2 * t))
            })
        ),
        Trident: implicitSpec(
            withRange([
                param('c', 'c', 0.1, -1, 1),
                param('d', 'd', 0.2, -1, 1),
                param('e', 'e', 0.3, -1, 1),
                param('f', 'f', 0.5, -1, 1)
            ], 5),
            'xy = cx³ + dx² + ex + f',
            (x, y, values) => x * y - (values.c * x ** 3 + values.d * x * x + values.e * x + values.f)
        ),
        Trifolium: polarSpec(
            [paramA()],
            'r = a cos(θ)(4sin²(θ) − 1)',
            (theta, values) => values.a * Math.cos(theta) * (4 * Math.sin(theta) ** 2 - 1)
        ),
        Trisectrix: implicitSpec(
            withRange([paramA()], 4),
            'y²(a + x) = x²(3a − x)',
            (x, y, values) => y * y * (values.a + x) - x * x * (3 * values.a - x)
        ),
        Tschirnhaus: implicitSpec(
            withRange([paramA()], 12, 1, 20),
            '',
            (x, y, values) => 27 * values.a * y * y - (values.a - x) * (8 * values.a + x) ** 2
        ),
        Watts: {
            variable: 'θ',
            parameters: [paramA(), paramB(5, 5, 8), param('c', 'c', 1.5, 0.1, 4)],
            formula: 'r² = b² − [a sin(θ) ± √(c² − a²cos²(θ))]²',
            sample(values, resolution) {
                const points = [];
                const count = Math.max(32, Math.floor(resolution));
                for (let index = 0; index <= count; index += 1) {
                    const theta = TAU * index / count;
                    const discriminant = values.c ** 2 - values.a ** 2 * Math.cos(theta) ** 2;
                    if (discriminant < 0) {
                        points.push(null);
                        continue;
                    }
                    const root = Math.sqrt(discriminant);
                    [1, -1].forEach(branch => {
                        const radiusSquared = values.b ** 2
                            - (values.a * Math.sin(theta) + branch * root) ** 2;
                        points.push(radiusSquared < 0 ? null : polarPoint(Math.sqrt(radiusSquared), theta));
                    });
                    points.push(null);
                }
                return points;
            }
        },
        Witch: parametricSpec(
            [paramA(), paramRange()],
            'x = at, y = a/(1 + t²)',
            (t, values) => ({ x: values.a * t, y: values.a / (1 + t * t) }),
            { start: values => -values.range, end: values => values.range }
        )
    };

    function selectEquation(curve, spec) {
        const preferredFamily = spec.variable === 'θ' ? 'polar' : spec.variable === 't' ? 'parametric' : 'cartesian';
        const equation = curve.equations.find(item => item.family === preferredFamily && item.tex.length)
            || curve.equations.find(item => item.tex.length);
        if (equation) {
            return equation;
        }
        return {
            label: 'Aucune équation affichée',
            family: 'other',
            tex: []
        };
    }

    const engineByCurve = {
        Astroid: 'astroid',
        Cardioid: 'cardioid',
        Catenary: 'catenary',
        Epicycloid: 'epicycloid',
        Equiangular: 'log-spiral',
        Lame: 'superellipse',
        Lemniscate: 'lemniscate',
        Lissajous: 'lissajous',
        Rhodonea: 'rose',
        Tractrix: 'tractrix',
        Tricuspoid: 'deltoid'
    };

    const specParametricFormulas = {
        Epicycloid: 'x = (a + b) cos(t) − b cos((a/b + 1)t), y = (a + b) sin(t) − b sin((a/b + 1)t)',
        Epitrochoid: 'x = (a + b) cos(t) − c cos((a/b + 1)t), y = (a + b) sin(t) − c sin((a/b + 1)t)',
        Hypocycloid: 'x = (a − b) cos(t) + b cos((a/b − 1)t), y = (a − b) sin(t) − b sin((a/b − 1)t)',
        Hypotrochoid: 'x = (a − b) cos(t) + c cos((a/b − 1)t), y = (a − b) sin(t) − c sin((a/b − 1)t)',
        Lame: 'x = a sgn(cos t) |cos t|^(2/n), y = b sgn(sin t) |sin t|^(2/n)',
        Plateau: 'x = a sin((m + n)t)/sin((m − n)t), y = 2a sin(mt) sin(nt)/sin((m − n)t)',
        Talbots: 'x = (a² + f² sin²(t)) cos(t)/a, y = (a² − 2f² + f² sin²(t)) sin(t)/b'
    };

    function getSpecParametricFormula(curveId, spec) {
        if (spec.variable !== 't') {
            return '';
        }
        if (specParametricFormulas[curveId]) {
            return specParametricFormulas[curveId];
        }
        return spec.formula.includes('x =') && spec.formula.includes('y =') ? spec.formula : '';
    }

    const models = catalog.curves.map(curve => {
        const spec = specs[curve.id];
        if (!spec) {
            throw new Error(`Modèle MacTutor manquant : ${curve.id}.`);
        }
        const equation = selectEquation(curve, spec);
        return {
            id: `mactutor-${curve.id}`,
            curveId: curve.id,
            engineId: engineByCurve[curve.id] || null,
            name: curve.name,
            category: 'MacTutor',
            variable: spec.variable,
            parameters: spec.parameters,
            formula: equation.tex.join(', '),
            parametricFormula: getSpecParametricFormula(curve.id, spec),
            equation,
            source: curve.url,
            curve,
            documentation: {
                history: 'Courbe MacTutor traçable issue du catalogue MacTutor.',
                discovery: 'Les équations sources et le lien vers la fiche MacTutor sont affichés dans le panneau du modèle.',
                applications: 'Ajustez les paramètres puis utilisez Tracer le modèle pour ajouter la courbe au canevas.'
            },
            sample(parameters, resolution) {
                return spec.sample(parameters, resolution);
            }
        };
    });

    const curveTrees = {};
    models.forEach(model => {
        if (!model.engineId) {
            return;
        }
        if (!curveTrees[model.engineId]) {
            curveTrees[model.engineId] = [];
        }
        curveTrees[model.engineId].push(model);
    });

    function getModel(id) {
        const normalized = String(id).startsWith('mactutor-') ? id : `mactutor-${id}`;
        return models.find(model => model.id === normalized);
    }

    return { models, getModel, curveTrees, engineByCurve };
}));
