(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GeometryExpression = api;
    }
}(typeof window !== 'undefined' ? window : globalThis, function () {
    const functions = {
        sin: { arity: 1, evaluate: Math.sin },
        cos: { arity: 1, evaluate: Math.cos },
        tan: { arity: 1, evaluate: Math.tan },
        asin: { arity: 1, evaluate: Math.asin },
        acos: { arity: 1, evaluate: Math.acos },
        atan: { arity: 1, evaluate: Math.atan },
        sqrt: { arity: 1, evaluate: Math.sqrt },
        ln: { arity: 1, evaluate: Math.log },
        log: { arity: 1, evaluate: Math.log10 },
        abs: { arity: 1, evaluate: Math.abs },
        exp: { arity: 1, evaluate: Math.exp },
        floor: { arity: 1, evaluate: Math.floor },
        ceil: { arity: 1, evaluate: Math.ceil },
        round: { arity: 1, evaluate: Math.round },
        pow: { arity: 2, evaluate: Math.pow }
    };

    function normalize(input) {
        return String(input)
            .trim()
            .replace(/²/g, '^2')
            .replace(/³/g, '^3')
            .replace(/π/g, 'pi')
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-')
            .replace(/\s+/g, '');
    }

    function tokenize(input) {
        const source = normalize(input);
        if (!source) {
            throw new Error('Expression vide.');
        }
        const tokens = [];
        let index = 0;
        while (index < source.length) {
            const char = source[index];
            if (/[0-9.]/.test(char)) {
                const start = index;
                let dots = 0;
                let digits = 0;
                while (index < source.length && /[0-9.]/.test(source[index])) {
                    if (source[index] === '.') {
                        dots += 1;
                    } else {
                        digits += 1;
                    }
                    index += 1;
                }
                if (dots > 1 || digits === 0) {
                    throw new Error('Nombre invalide.');
                }
                if (index < source.length && /[eE]/.test(source[index])) {
                    const exponentStart = index;
                    index += 1;
                    if (index < source.length && /[+-]/.test(source[index])) {
                        index += 1;
                    }
                    const digitsStart = index;
                    while (index < source.length && /[0-9]/.test(source[index])) {
                        index += 1;
                    }
                    if (digitsStart === index) {
                        index = exponentStart;
                    }
                }
                tokens.push({ type: 'number', value: Number(source.slice(start, index)) });
                continue;
            }
            if (/[a-zA-Z_]/.test(char)) {
                const start = index;
                while (index < source.length && /[a-zA-Z_]/.test(source[index])) {
                    index += 1;
                }
                tokens.push({ type: 'identifier', value: source.slice(start, index).toLowerCase() });
                continue;
            }
            if ('+-*/^%(),'.includes(char)) {
                tokens.push({ type: char });
                index += 1;
                continue;
            }
            throw new Error(`Caractère inattendu « ${char} ».`);
        }
        tokens.push({ type: 'end' });
        return tokens;
    }

    function parse(input) {
        const tokens = tokenize(input);
        let current = 0;

        function peek() {
            return tokens[current];
        }

        function consume(type) {
            if (peek().type !== type) {
                throw new Error(`Caractère « ${type} » attendu.`);
            }
            const token = peek();
            current += 1;
            return token;
        }

        function startsPrimary(token) {
            return token.type === 'number' || token.type === 'identifier' || token.type === '(';
        }

        function parsePrimary() {
            const token = peek();
            if (token.type === 'number') {
                current += 1;
                return { type: 'number', value: token.value };
            }
            if (token.type === '(') {
                current += 1;
                const expression = parseAdditive();
                consume(')');
                return expression;
            }
            if (token.type === 'identifier') {
                current += 1;
                const name = token.value;
                if (peek().type === '(' && functions[name]) {
                    current += 1;
                    const args = [];
                    if (peek().type === ')') {
                        throw new Error(`La fonction ${name} attend des arguments.`);
                    }
                    args.push(parseAdditive());
                    while (peek().type === ',') {
                        current += 1;
                        args.push(parseAdditive());
                    }
                    consume(')');
                    const definition = functions[name];
                    if (args.length !== definition.arity) {
                        throw new Error(`La fonction ${name} attend ${definition.arity} argument(s).`);
                    }
                    return { type: 'call', name, args };
                }
                if (peek().type === '(' && !['x', 'pi', 'e'].includes(name)) {
                    throw new Error(`Fonction inconnue : ${name}.`);
                }
                if (name === 'x') {
                    return { type: 'variable' };
                }
                if (name === 'pi' || name === 'e') {
                    return { type: 'constant', name };
                }
                throw new Error(`Identifiant inconnu : ${name}.`);
            }
            throw new Error('Expression mathématique incomplète.');
        }

        function parsePower() {
            const left = parsePrimary();
            if (peek().type === '^') {
                current += 1;
                const right = parseUnary();
                return { type: 'binary', operator: '^', left, right };
            }
            return left;
        }

        function parseUnary() {
            if (peek().type === '+' || peek().type === '-') {
                const operator = peek().type;
                current += 1;
                return { type: 'unary', operator, argument: parseUnary() };
            }
            return parsePower();
        }

        function parseMultiplicative() {
            let left = parseUnary();
            while (true) {
                const token = peek();
                if (token.type === '*' || token.type === '/' || token.type === '%') {
                    current += 1;
                    const right = parseUnary();
                    left = { type: 'binary', operator: token.type, left, right };
                    continue;
                }
                if (startsPrimary(token)) {
                    const right = parseUnary();
                    left = { type: 'binary', operator: '*', left, right };
                    continue;
                }
                break;
            }
            return left;
        }

        function parseAdditive() {
            let left = parseMultiplicative();
            while (peek().type === '+' || peek().type === '-') {
                const operator = peek().type;
                current += 1;
                const right = parseMultiplicative();
                left = { type: 'binary', operator, left, right };
            }
            return left;
        }

        const ast = parseAdditive();
        if (peek().type !== 'end') {
            throw new Error('Expression mathématique invalide.');
        }
        return ast;
    }

    function evaluateNode(node, x) {
        switch (node.type) {
            case 'number':
                return node.value;
            case 'constant':
                return node.name === 'pi' ? Math.PI : Math.E;
            case 'variable':
                return x;
            case 'unary':
                return node.operator === '-' ? -evaluateNode(node.argument, x) : evaluateNode(node.argument, x);
            case 'binary': {
                const left = evaluateNode(node.left, x);
                const right = evaluateNode(node.right, x);
                switch (node.operator) {
                    case '+': return left + right;
                    case '-': return left - right;
                    case '*': return left * right;
                    case '/': return left / right;
                    case '%': return left % right;
                    case '^': return Math.pow(left, right);
                    default: throw new Error('Opérateur inconnu.');
                }
            }
            case 'call':
                return functions[node.name].evaluate(...node.args.map(arg => evaluateNode(arg, x)));
            default:
                throw new Error('Expression invalide.');
        }
    }

    function containsVariable(node) {
        if (node.type === 'variable') {
            return true;
        }
        if (node.type === 'unary') {
            return containsVariable(node.argument);
        }
        if (node.type === 'binary') {
            return containsVariable(node.left) || containsVariable(node.right);
        }
        if (node.type === 'call') {
            return node.args.some(containsVariable);
        }
        return false;
    }

    function compile(input) {
        const ast = parse(input);
        return {
            evaluate(x = 0) {
                return evaluateNode(ast, x);
            },
            hasVariable: containsVariable(ast)
        };
    }

    function evaluate(input, x = 0) {
        return compile(input).evaluate(x);
    }

    return { compile, evaluate };
}));
