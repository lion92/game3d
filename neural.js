// Neural Network for AI
class NeuralNetwork {
    constructor(layers) {
        this.layers = layers;
        this.weights = [];
        this.biases = [];

        for (let i = 0; i < layers.length - 1; i++) {
            this.weights.push(this.createMatrix(layers[i + 1], layers[i]));
            this.biases.push(this.createMatrix(layers[i + 1], 1));
        }
    }

    createMatrix(rows, cols) {
        const matrix = [];
        for (let i = 0; i < rows; i++) {
            matrix[i] = [];
            for (let j = 0; j < cols; j++) {
                matrix[i][j] = Math.random() * 2 - 1;
            }
        }
        return matrix;
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    predict(inputs) {
        let current = inputs;

        for (let i = 0; i < this.weights.length; i++) {
            const weighted = this.matrixMultiply(this.weights[i], current);
            const biased = this.matrixAdd(weighted, this.biases[i]);
            current = biased.map(x => this.sigmoid(x[0]));
        }

        return current;
    }

    matrixMultiply(a, b) {
        const result = [];
        for (let i = 0; i < a.length; i++) {
            result[i] = [0];
            for (let j = 0; j < a[i].length; j++) {
                result[i][0] += a[i][j] * b[j];
            }
        }
        return result;
    }

    matrixAdd(a, b) {
        return a.map((row, i) => [row[0] + b[i][0]]);
    }

    mutate(rate) {
        for (let i = 0; i < this.weights.length; i++) {
            for (let j = 0; j < this.weights[i].length; j++) {
                for (let k = 0; k < this.weights[i][j].length; k++) {
                    if (Math.random() < rate) {
                        this.weights[i][j][k] += (Math.random() * 2 - 1) * 0.5;
                    }
                }
            }
        }
    }

    crossover(partner) {
        const child = new NeuralNetwork(this.layers);

        for (let i = 0; i < this.weights.length; i++) {
            for (let j = 0; j < this.weights[i].length; j++) {
                for (let k = 0; k < this.weights[i][j].length; k++) {
                    // 50% chance to inherit from either parent
                    if (Math.random() < 0.5) {
                        child.weights[i][j][k] = this.weights[i][j][k];
                    } else {
                        child.weights[i][j][k] = partner.weights[i][j][k];
                    }
                }
            }

            for (let j = 0; j < this.biases[i].length; j++) {
                if (Math.random() < 0.5) {
                    child.biases[i][j] = this.biases[i][j];
                } else {
                    child.biases[i][j] = partner.biases[i][j];
                }
            }
        }

        return child;
    }

    // Save network to JSON
    toJSON() {
        return {
            layers: this.layers,
            weights: this.weights,
            biases: this.biases
        };
    }

    // Load network from JSON
    static fromJSON(json) {
        const nn = new NeuralNetwork(json.layers);
        nn.weights = json.weights;
        nn.biases = json.biases;
        return nn;
    }
}