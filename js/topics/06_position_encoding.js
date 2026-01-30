/**
 * Topic: 06_position_encoding
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['06_position_encoding'] = async () => {
        try {
            console.log("Position Encoding init starting...");
            if (!d3) console.error("D3 is missing in Position Encoding!");
            const descId = 'desc-position-encoding';
            const vizId = 'viz-position-encoding';
            const controlsId = 'controls-position-encoding';

            // 1. Content
            const descEl = document.getElementById(descId);
            if (!descEl) console.error("Desc Element not found!");
            descEl.innerHTML = `
                <p>Unlike RNNs, the Transformer processes all tokens in parallel. This means it has <strong>no inherent sense of order</strong>. "Dog bites man" and "Man bites dog" would look identical to the self-attention mechanism without position info.</p>

                <h4>The Intuition: Continuous Clock</h4>
                <p>Imagine a set of hands on a clock moving at different speeds. By looking at the positions of all hands, you can tell the exact time.</p>
                <p>Similarly, we add sine and cosine waves of different frequencies to the input embeddings. This creates a unique "geometric signature" for each position.</p>

                <h4>The Math:</h4>
                <p>For a position $pos$ and dimension $i$:</p>
                <p>$$ PE_{(pos, 2i)} = \\sin(pos / 10000^{2i/d_{model}}) $$</p>
                <p>$$ PE_{(pos, 2i+1)} = \\cos(pos / 10000^{2i/d_{model}}) $$</p>
                <p><strong>Why this works?</strong> For any fixed offset $k$, $PE_{pos+k}$ can be represented as a linear function of $PE_{pos}$. This makes it easy for the model to learn relative positions (e.g., "attend to the word 3 steps back").</p>
            `;

            // 2. Controls
            const controls = document.getElementById(controlsId);
            controls.innerHTML = `
                <div class="text-muted mb-2">Visualizing Positional Encodings (Depth vs Position)</div>
                <div class="alert alert-info py-2 small"><i class="fas fa-info-circle me-2"></i>Hover over the heatmap to see the unique signature for each position.</div>
            `;

            // 3. Visualization
            const { svg, width, height } = createSvg(vizId);

            const dModel = 64; // Visual depth
            const maxPos = 50; // Sequence length

            // Generate PE Matrix
            const peMatrix = [];
            for (let pos = 0; pos < maxPos; pos++) {
                const row = [];
                for (let i = 0; i < dModel; i++) {
                    const angle = pos / Math.pow(10000, (2 * Math.floor(i/2)) / dModel);
                    if (i % 2 === 0) {
                        row.push(Math.sin(angle));
                    } else {
                        row.push(Math.cos(angle));
                    }
                }
                peMatrix.push(row);
            }

            // Draw Heatmap
            // We want to fit 50x64 into the svg
            const cellWidth = (width - 60) / dModel;
            const cellHeight = (height - 60) / maxPos;

            const g = svg.append("g").attr("transform", "translate(40, 20)");

            // Labels
            svg.append("text").attr("transform", "rotate(-90)").attr("x", -height/2).attr("y", 15).attr("text-anchor", "middle").attr("fill", "#aaa").text("Position Sequence (0 to 50)");
            svg.append("text").attr("x", width/2).attr("y", height - 5).attr("text-anchor", "middle").attr("fill", "#aaa").text("Embedding Dimension (Depth)");

            const scale = d3.scaleSequential()
                .domain([-1, 1])
                .interpolator(d3.interpolateRdBu); // Red to Blue sine wave

            // Draw using canvas-like approach (many rects)
            peMatrix.forEach((row, i) => {
                row.forEach((val, j) => {
                    g.append("rect")
                        .attr("x", j * cellWidth)
                        .attr("y", i * cellHeight)
                        .attr("width", cellWidth)
                        .attr("height", cellHeight)
                        .attr("fill", scale(val))
                        .style("shape-rendering", "crispEdges"); // Sharp pixels
                });
            });

            // Add interaction line
            const overlay = svg.append("rect")
                .attr("x", 40).attr("y", 20)
                .attr("width", dModel * cellWidth)
                .attr("height", maxPos * cellHeight)
                .attr("fill", "transparent")
                .on("mousemove", function(event) {
                    const [mx, my] = d3.pointer(event);
                    const relativeY = my - 20;
                    const posIndex = Math.floor(relativeY / cellHeight);

                    // Clear previous highlights
                    g.selectAll(".highlight-rect").remove();

                    if (posIndex >= 0 && posIndex < maxPos) {
                        // Highlight row
                        g.append("rect")
                            .attr("class", "highlight-rect")
                            .attr("x", 0)
                            .attr("y", posIndex * cellHeight)
                            .attr("width", dModel * cellWidth)
                            .attr("height", cellHeight)
                            .attr("fill", "none")
                            .attr("stroke", "#ffc107")
                            .attr("stroke-width", 2);

                        // Show tooltip? Or update external text
                        // For now just highlight is good visual feedback of "unique signature"
                    }
                });

            if (window.MathJax && window.MathJax.typesetPromise) {
                 window.MathJax.typesetPromise([document.getElementById(descId)]);
            }
        } catch (e) {
            console.error("Error in Position Encoding init:", e);
        }
    };

})();
