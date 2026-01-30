/**
 * Topic: 08_masked_attention
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['08_masked_attention'] = async () => {
        const descId = 'desc-masked-attention';
        const vizId = 'viz-masked-attention';
        const controlsId = 'controls-masked-attention';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>In the <strong>Decoder</strong>, we must prevent positions from attending to subsequent positions. This is because, during inference, the output tokens are generated one by one.</p>
            <p>If position 2 could look at position 3, it would be "cheating" (seeing the future).</p>
            <p>We achieve this by adding a <strong>Mask</strong> to the scores (before Softmax). The mask contains $-\\infty$ in the upper triangle.</p>
            <p>$$ \\text{MaskedAttention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}} + M\\right)V $$</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
            <div class="form-check form-switch">
                <input class="form-check-input" type="checkbox" id="mask-toggle" checked>
                <label class="form-check-label" for="mask-toggle">Apply Look-Ahead Mask</label>
            </div>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        // Fake raw scores (random)
        const dim = 5;
        const rawScores = [];
        for(let i=0; i<dim; i++) {
            const row = [];
            for(let j=0; j<dim; j++) row.push(Math.random());
            rawScores.push(row);
        }

        const render = () => {
            svg.selectAll("*").remove();
            const applyMask = document.getElementById('mask-toggle').checked;

            // Prepare data
            const displayData = rawScores.map((row, i) => row.map((val, j) => {
                if (applyMask && j > i) return -999; // Masked
                return val;
            }));

            // Show Matrix
            // We use a custom color scale where -999 is black/grey
            const scale = d3.scaleSequential()
                .domain([0, 1])
                .interpolator(d3.interpolateBlues);

            const colorScale = (val) => {
                if (val === -999) return "#222"; // Masked color
                return scale(val);
            };

            drawMatrix(svg, displayData, {
                x: width/2 - 100,
                y: 50,
                cellSize: 40,
                title: applyMask ? "Masked Scores (Upper Triangle -∞)" : "Unmasked Scores",
                colorScale: colorScale
            });

            // Explanation
            const text = applyMask
                ? "Position i cannot attend to j > i. Softmax becomes 0."
                : "All positions can attend to all others (allowed in Encoder).";

            svg.append("text")
                .attr("x", width/2)
                .attr("y", 300)
                .attr("text-anchor", "middle")
                .attr("fill", COLORS.text)
                .text(text);
        };

        document.getElementById('mask-toggle').addEventListener('change', render);
        render();

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
