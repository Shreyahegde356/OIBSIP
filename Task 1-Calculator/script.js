const display = document.getElementById("display");
const buttons = document.querySelectorAll(".buttons button");

let expression = "";
let justCalculated = false;

function updateDisplay() {
    display.value = expression || "0";
}

function clearCalculator() {
    expression = "";
    justCalculated = false;
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}

function addValue(value) {
    if (justCalculated && /[0-9.(]/.test(value)) {
        expression = "";
    }

    justCalculated = false;
    expression += value;
    updateDisplay();
}

// Mathematical expression parser
function calculate(input) {
    const tokens = input.match(/\d*\.?\d+|[()+\-*/%]/g);

    if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {
        let result = parseTerm();

        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = parseTerm();

            result = operator === "+"
                ? result + next
                : result - next;
        }

        return result;
    }

    function parseTerm() {
        let result = parseUnary();

        while (["*", "/", "%"].includes(tokens[position])) {
            const operator = tokens[position++];
            const next = parseUnary();

            if (operator === "*") {
                result *= next;
            } else if (operator === "/") {
                if (next === 0) throw new Error("Cannot divide by zero");
                result /= next;
            } else {
                result %= next;
            }
        }

        return result;
    }

    function parseUnary() {
        if (tokens[position] === "-") {
            position++;
            return -parseUnary();
        }

        if (tokens[position] === "+") {
            position++;
            return parseUnary();
        }

        return parsePrimary();
    }

    function parsePrimary() {
        const token = tokens[position++];

        if (token === "(") {
            const result = parseExpression();

            if (tokens[position] !== ")") {
                throw new Error("Missing bracket");
            }

            position++;
            return result;
        }

        if (token === undefined || !/^\d*\.?\d+$/.test(token)) {
            throw new Error("Invalid number");
        }

        return Number(token);
    }

    const result = parseExpression();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}

function showResult(value) {
    if (!Number.isFinite(value)) {
        throw new Error("Invalid result");
    }

    expression = Number(value.toPrecision(12)).toString();
    justCalculated = true;
    updateDisplay();
}

function calculateResult() {
    try {
        if (!expression) return;
        showResult(calculate(expression));
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

function percentage() {
    try {
        if (!expression) return;
        showResult(calculate(expression) / 100);
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

function squareRoot() {
    try {
        if (!expression) return;

        const value = calculate(expression);

        if (value < 0) throw new Error();

        showResult(Math.sqrt(value));
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

function square() {
    try {
        if (!expression) return;
        const value = calculate(expression);
        showResult(value * value);
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

function reciprocal() {
    try {
        if (!expression) return;

        const value = calculate(expression);

        if (value === 0) throw new Error();

        showResult(1 / value);
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

function toggleSign() {
    try {
        if (!expression) return;
        showResult(-calculate(expression));
    } catch {
        expression = "Error";
        justCalculated = true;
        updateDisplay();
    }
}

// BUTTON CONTROLS
buttons.forEach(button => {
    button.addEventListener("click", () => {

        const value = button.textContent.trim();

        if (value === "AC" || value === "C") {
            clearCalculator();
            return;
        }

        if (value === "DEL") {
            deleteLast();
            return;
        }

        if (value === "=" || value === "ENTER") {
            calculateResult();
            return;
        }

        if (value === "%") {
            percentage();
            return;
        }

        if (value === "√") {
            squareRoot();
            return;
        }

        if (value === "x²") {
            square();
            return;
        }

        if (value === "1/x") {
            reciprocal();
            return;
        }

        if (value === "±") {
            toggleSign();
            return;
        }

        if (value === "÷") {
            addValue("/");
            return;
        }

        if (value === "×") {
            addValue("*");
            return;
        }

        if (value === "−") {
            addValue("-");
            return;
        }

        addValue(value);
    });
});

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        addValue(key);
    } else if (["+", "-", "*", "/", "(", ")", "%"].includes(key)) {
        addValue(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculateResult();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape" || key === "Delete") {
        clearCalculator();
    } else if (key.toLowerCase() === "r") {
        squareRoot();
    } else if (key.toLowerCase() === "s") {
        square();
    } else if (key.toLowerCase() === "i") {
        reciprocal();
    }
});

updateDisplay();
