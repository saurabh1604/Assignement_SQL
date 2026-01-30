/**
 * Topic: 02_rnn_issues
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['02_rnn_issues'] = async () => {
        const descId = 'desc-rnn-issues';
        const vizId = 'viz-rnn-issues';
        const controlsId = 'controls-rnn-issues';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>While RNNs are powerful, they suffer from the <strong>Vanishing Gradient Problem</strong>.</p>
            <p>During backpropagation, gradients flow backward from the output error to the earlier layers. </p>
            <p>$$ \\frac{\\partial L}{\\partial W} = \\sum_{t=1}^{T} \\frac{\\partial L_t}{\\partial W} $$</p>
            <p>The term involves a product of Jacobians: $ \\prod_{k=t}^{T} \\frac{\\partial h_k}{\\partial h_{k-1}} $.</p>
            <p>If the weights are small (or the tanh derivative is < 1), this product exponentially decays to zero. This means the model <strong>forgets</strong> information from the distant past.</p>
            <div class="alert alert-warning mt-3">
                <strong>Interactive Demo:</strong> Increase the sequence length and inject a signal. Observe how the signal strength (opacity/size) fades as it travels through time.
            </div>
        `;

        // 2. Controls
        const controls = document.getElementById(controlsId);
        controls.innerHTML = `
            <div class="d-flex align-items-center mb-3">
                <label class="me-3">Sequence Length:</label>
                <input type="range" id="slider-seq-len" class="form-range w-50" min="5" max="20" value="10">
                <span id="val-seq-len" class="ms-2 badge bg-secondary">10</span>
            </div>
            <button id="btn-inject" class="btn btn-warning text-dark"><i class="fas fa-bolt me-2"></i>Inject Signal</button>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const drawChain = (length) => {
            svg.selectAll("*").remove(); // Clear

            const padding = 40;
            const availableWidth = width - 2 * padding;
            const spacing = availableWidth / (length - 1);
            const midY = height / 2;

            // Draw Nodes
            const nodes = d3.range(length).map(i => ({
                id: i,
                x: padding + i * spacing,
                y: midY
            }));

            // Links
            svg.selectAll("line")
                .data(nodes.slice(0, -1))
                .enter().append("line")
                .attr("x1", d => d.x + 20)
                .attr("y1", d => d.y)
                .attr("x2", (d, i) => nodes[i+1].x - 20)
                .attr("y2", d => d.y)
                .attr("stroke", "#555")
                .attr("stroke-width", 2);

            svg.selectAll("circle")
                .data(nodes)
                .enter().append("circle")
                .attr("cx", d => d.x)
                .attr("cy", d => d.y)
                .attr("r", 20)
                .attr("fill", "#333")
                .attr("stroke", COLORS.hidden)
                .attr("stroke-width", 2)
                .attr("class", "rnn-node");

            svg.selectAll("text")
                .data(nodes)
                .enter().append("text")
                .attr("x", d => d.x)
                .attr("y", d => d.y + 40)
                .attr("text-anchor", "middle")
                .attr("fill", COLORS.text)
                .style("font-size", "12px")
                .text(d => `h${d.id}`);

            return nodes;
        };

        let currentNodes = drawChain(10);

        // Animation Logic
        const injectSignal = () => {
            // Reset state
            svg.selectAll(".rnn-node").attr("fill", "#333").attr("r", 20);

            let strength = 1.0;
            const decay = 0.85; // Decay factor

            currentNodes.forEach((node, i) => {
                const delay = i * 200;

                d3.select(svg.selectAll(".rnn-node").nodes()[i])
                    .transition()
                    .delay(delay)
                    .duration(200)
                    .attr("fill", d3.interpolateReds(strength)) // Red = strong signal
                    .attr("r", 20 * (0.5 + 0.5 * strength)) // Shrink slightly
                    .on("end", function() {
                        // Return to normal-ish but keep some tint? Or fade out?
                        // Let's keep the tint to show the final state
                    });

                strength *= decay;
            });
        };

        // Listeners
        const slider = document.getElementById('slider-seq-len');
        slider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            document.getElementById('val-seq-len').innerText = val;
            currentNodes = drawChain(val);
        });

        document.getElementById('btn-inject').addEventListener('click', injectSignal);

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
