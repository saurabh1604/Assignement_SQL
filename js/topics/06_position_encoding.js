/**
 * Topic: 06_position_encoding
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['06_position_encoding'] = async () => {
        const descId = 'desc-position-encoding';
        const vizId = 'viz-position-encoding';
        const controlsId = 'controls-position-encoding';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>Unlike RNNs, the Transformer processes all tokens in parallel. This means it has <strong>no inherent sense of order</strong>.</p>
            <p>To fix this, we inject information about the position of the tokens into the embeddings.</p>
            <p>The authors used sine and cosine functions of different frequencies:</p>
            <p>$$ PE_{(pos, 2i)} = \\sin(pos / 10000^{2i/d_{model}}) $$</p>
            <p>$$ PE_{(pos, 2i+1)} = \\cos(pos / 10000^{2i/d_{model}}) $$</p>
            <p>This creates a unique geometric signature for each position that the model can easily learn to attend to (e.g., attending to "relative position -1").</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
            <div class="text-muted mb-2">Visualizing Positional Encodings (Depth vs Position)</div>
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
        svg.append("text").attr("transform", "rotate(-90)").attr("x", -height/2).attr("y", 15).attr("text-anchor", "middle").attr("fill", "#aaa").text("Position Sequence");
        svg.append("text").attr("x", width/2).attr("y", height - 5).attr("text-anchor", "middle").attr("fill", "#aaa").text("Embedding Dimension (Depth)");

        const scale = d3.scaleSequential()
            .domain([-1, 1])
            .interpolator(d3.interpolateRdBu); // Red to Blue sine wave

        // Use Canvas for performance if needed, but for 50x64 (3200 rects) SVG is fine
        peMatrix.forEach((row, i) => {
            row.forEach((val, j) => {
                g.append("rect")
                    .attr("x", j * cellWidth)
                    .attr("y", i * cellHeight)
                    .attr("width", cellWidth)
                    .attr("height", cellHeight)
                    .attr("fill", scale(val));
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

                if (posIndex >= 0 && posIndex < maxPos) {
                    // Show tooltip or highlight line
                    // Highlight row?
                }
            });

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
