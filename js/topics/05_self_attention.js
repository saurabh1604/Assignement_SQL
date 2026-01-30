/**
 * Topic: 05_self_attention
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['05_self_attention'] = async () => {
        try {
            console.log("Self-Attention init starting...");
            if (!d3) console.error("D3 is missing in Self-Attention!");
            const descId = 'desc-self-attention';
            const vizId = 'viz-self-attention';
            const controlsId = 'controls-self-attention';

            // 1. Content
            const descEl = document.getElementById(descId);
            if (!descEl) console.error("Desc Element not found!");
            descEl.innerHTML = `
                <p><strong>Self-Attention</strong> is the mechanism that allows the model to "understand" a word by looking at its relationship with every other word in the sentence.</p>
                <p>Think of it as a <strong>Database Query</strong>:</p>
                <ul>
                    <li><span style="color:#0dcaf0"><strong>Query ($q$)</strong></span>: What I am looking for? (e.g., "subject of the sentence")</li>
                    <li><span style="color:#ffc107"><strong>Key ($k$)</strong></span>: What do I define myself as? (e.g., "I am a noun")</li>
                    <li><span style="color:#28a745"><strong>Value ($v$)</strong></span>: What is my actual content? (e.g., the word embedding itself)</li>
                </ul>
                <p>For each input vector $x$, we generate these three vectors using learnable weight matrices $W^Q, W^K, W^V$.</p>

                <h4>The Intuitive Calculation:</h4>
                <ol>
                    <li><strong>Similarity Search ($QK^T$):</strong> We calculate the dot product between the <span style="color:#0dcaf0">Query</span> of the current word and the <span style="color:#ffc107">Keys</span> of all other words. A high dot product means they are highly related (they "attend" to each other).</li>
                    <li><strong>Stability Scaling ($\sqrt{d_k}$):</strong> As the dimension $d_k$ grows, the dot products can get huge, pushing the Softmax into regions where gradients are tiny. Dividing by $\sqrt{d_k}$ brings numbers back to a manageable range (variance=1).</li>
                    <li><strong>Normalization (Softmax):</strong> We convert the raw scores into probabilities so they sum to 1. This is the "attention weight".</li>
                    <li><strong>Content Aggregation ($z$):</strong> We take a weighted sum of the <span style="color:#28a745">Values</span> using the attention weights. This produces a new representation $z$ that is a mix of all relevant words.</li>
                </ol>
                <div class="alert alert-dark border-secondary">
                    <p class="mb-0">$$ \\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V $$</p>
                </div>
            `;

            // 2. Controls
            const controls = document.getElementById(controlsId);
            controls.innerHTML = `
                <div class="btn-group" role="group">
                    <button id="sa-step-1" class="btn btn-outline-light active">1. Inputs & Weights</button>
                    <button id="sa-step-2" class="btn btn-outline-light">2. Q, K, V</button>
                    <button id="sa-step-3" class="btn btn-outline-light">3. Scores ($QK^T$)</button>
                    <button id="sa-step-4" class="btn btn-outline-light">4. Output ($AV$)</button>
                </div>
                <div id="sa-explanation" class="mt-3 text-info">Input vectors X multiplied by Weights to get Q, K, V.</div>
            `;

            // 3. Visualization
            const { svg, width, height } = createSvg(vizId);

            // Data Setup
            // 2 Tokens, Dim=3
            const inputs = [[1, 0, 1], [0, 1, 1]]; // "Token A", "Token B"
            const dim = 3;

            // Random weights (fixed seed-ish)
            const WQ = [[0.5, 0.2, 0.1], [0.3, 0.5, 0.2], [0.1, 0.1, 0.8]];
            const WK = [[0.4, 0.1, 0.2], [0.2, 0.6, 0.1], [0.1, 0.2, 0.7]];
            const WV = [[0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]];

            // Helper Matrix Mult
            const matMul = (A, B) => {
                const result = [];
                for (let i = 0; i < A.length; i++) {
                    const row = [];
                    for (let j = 0; j < B[0].length; j++) {
                        let sum = 0;
                        for (let k = 0; k < A[0].length; k++) {
                            sum += A[i][k] * B[k][j];
                        }
                        row.push(sum);
                    }
                    result.push(row);
                }
                return result;
            };

            // Transpose
            const transpose = (m) => m[0].map((_, i) => m.map(x => x[i]));

            const Q = matMul(inputs, WQ);
            const K = matMul(inputs, WK);
            const V = matMul(inputs, WV);

            const KT = transpose(K);
            const scoresRaw = matMul(Q, KT);
            // Softmax per row
            const attentionWeights = scoresRaw.map(row => MathUtils.softmax(row));
            const output = matMul(attentionWeights, V);

            // State Management
            let currentStep = 1;

            const renderStep = () => {
                svg.selectAll("*").remove();
                const midX = width / 2;
                const midY = height / 2;

                if (currentStep === 1) {
                    // Show Inputs and W matrices
                    drawMatrix(svg, inputs, { x: 50, y: 50, cellSize: 40, title: "Inputs (X)" });

                    drawMatrix(svg, WQ, { x: 250, y: 50, cellSize: 30, title: "W_Q (Query Weights)", colorScale: d3.scaleSequential(d3.interpolateBlues) });
                    drawMatrix(svg, WK, { x: 380, y: 50, cellSize: 30, title: "W_K (Key Weights)", colorScale: d3.scaleSequential(d3.interpolateOranges) });
                    drawMatrix(svg, WV, { x: 510, y: 50, cellSize: 30, title: "W_V (Value Weights)", colorScale: d3.scaleSequential(d3.interpolateGreens) });

                    svg.append("text").attr("x", midX).attr("y", 200).attr("text-anchor", "middle").attr("fill", "#aaa").text("X multiplied by W's creates Q, K, V");
                }
                else if (currentStep === 2) {
                    // Show Q, K, V
                    drawMatrix(svg, Q, { x: 50, y: 100, cellSize: 40, title: "Query (Q)", colorScale: d3.scaleSequential(d3.interpolateBlues) });
                    drawMatrix(svg, K, { x: 250, y: 100, cellSize: 40, title: "Key (K)", colorScale: d3.scaleSequential(d3.interpolateOranges) });
                    drawMatrix(svg, V, { x: 450, y: 100, cellSize: 40, title: "Value (V)", colorScale: d3.scaleSequential(d3.interpolateGreens) });
                }
                else if (currentStep === 3) {
                    // Show Score Calc
                    drawMatrix(svg, Q, { x: 50, y: 50, cellSize: 30, title: "Q", colorScale: d3.scaleSequential(d3.interpolateBlues) });
                    svg.append("text").attr("x", 170).attr("y", 100).text("x").attr("fill", "white");
                    drawMatrix(svg, KT, { x: 200, y: 50, cellSize: 30, title: "K_Transpose", colorScale: d3.scaleSequential(d3.interpolateOranges) });

                    svg.append("text").attr("x", 320).attr("y", 100).text("=").attr("fill", "white");

                    drawMatrix(svg, attentionWeights, { x: 350, y: 50, cellSize: 40, title: "Softmax(Scores)" });
                }
                else if (currentStep === 4) {
                     // Show Final Mult
                    drawMatrix(svg, attentionWeights, { x: 50, y: 100, cellSize: 40, title: "Attention Weights" });
                    svg.append("text").attr("x", 180).attr("y", 150).text("x").attr("fill", "white");
                    drawMatrix(svg, V, { x: 220, y: 100, cellSize: 40, title: "Values (V)", colorScale: d3.scaleSequential(d3.interpolateGreens) });

                    svg.append("text").attr("x", 380).attr("y", 150).text("=").attr("fill", "white");

                    drawMatrix(svg, output, { x: 420, y: 100, cellSize: 40, title: "Output (Z)", colorScale: d3.scaleSequential().domain([0, 2]).interpolator(d3.interpolateGreens) });
                }
            };

            // Listeners
            [1, 2, 3, 4].forEach(i => {
                const btn = document.getElementById(`sa-step-${i}`);
                if (btn) {
                    btn.addEventListener('click', (e) => {
                        currentStep = i;
                        // Update active button
                        document.querySelectorAll('#controls-self-attention .btn').forEach(b => b.classList.remove('active'));
                        e.target.classList.add('active');

                        // Update text
                        const texts = [
                            "Input vectors X multiplied by Weights to get Q, K, V.",
                            "Q, K, and V matrices represent the input in different subspaces (Search vs Content).",
                            "Dot product of Q and K^T gives raw affinity scores. Softmax normalizes them to sum to 1.",
                            "Multiply normalized scores with V to get the final context-aware embedding."
                        ];
                        document.getElementById('sa-explanation').innerText = texts[i-1];

                        renderStep();
                    });
                }
            });

            renderStep();

            if (window.MathJax && window.MathJax.typesetPromise) {
                 window.MathJax.typesetPromise([document.getElementById(descId)]);
            }
        } catch (e) {
            console.error("Error in Self-Attention init:", e);
        }
    };

})();
