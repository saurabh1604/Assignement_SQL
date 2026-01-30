/**
 * Topic: 07_layer_norm
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['07_layer_norm'] = async () => {
        const descId = 'desc-layer-norm';
        const vizId = 'viz-layer-norm';
        const controlsId = 'controls-layer-norm';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p><strong>Layer Normalization</strong> is applied after each sub-layer. It stabilizes training by normalizing the inputs across the features dimension.</p>
            <p>For a vector $x$, we calculate the mean $\\mu$ and variance $\\sigma^2$:</p>
            <p>$$ \\hat{x} = \\frac{x - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} $$</p>
            <p>Then we apply learnable parameters $\\gamma$ (scale) and $\\beta$ (shift):</p>
            <p>$$ y = \\gamma \\hat{x} + \\beta $$</p>
            <p>This ensures the activations don't explode or vanish.</p>
        `;

        // 2. Controls
        const controls = document.getElementById(controlsId);
        controls.innerHTML = `
            <button id="ln-randomize" class="btn btn-outline-info">Randomize Inputs</button>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        let data = [2, 5, -3, 8, -1]; // initial vector

        const render = () => {
            svg.selectAll("*").remove();

            const mean = d3.mean(data);
            const std = d3.deviation(data);
            const normalized = data.map(d => (d - mean) / std);

            // Layout
            const startX = 50;
            const startY = 100;
            const barWidth = 40;
            const spacing = 60;

            // Draw Original
            svg.append("text").attr("x", startX).attr("y", startY - 50).text("Input Vector x").attr("fill", "#fff");

            const yScale = d3.scaleLinear().domain([-10, 10]).range([50, -50]);

            data.forEach((d, i) => {
                const h = yScale(d);
                svg.append("rect")
                    .attr("x", startX + i * spacing)
                    .attr("y", startY) // Baseline
                    .attr("width", barWidth)
                    .attr("height", Math.abs(d) * 5)
                    .attr("y", d > 0 ? startY - Math.abs(d)*5 : startY)
                    .attr("fill", COLORS.input);

                svg.append("text").attr("x", startX + i * spacing + 10).attr("y", startY + (d>0?20:-20)).text(d.toFixed(1)).attr("fill", "white").style("font-size", "10px");
            });

            // Draw Arrow
            svg.append("line")
                .attr("x1", startX + 2.5 * spacing).attr("y1", startY + 80)
                .attr("x2", startX + 2.5 * spacing).attr("y2", startY + 130)
                .attr("stroke", "#fff").attr("marker-end", "url(#arrowhead)");

            svg.append("text").attr("x", startX + 3 * spacing).attr("y", startY + 110).text(`μ=${mean.toFixed(1)}, σ=${std.toFixed(1)}`).attr("fill", COLORS.attention).style("font-size", "12px");

            // Draw Normalized
            const normY = startY + 200;
            svg.append("text").attr("x", startX).attr("y", normY - 50).text("Normalized x̂").attr("fill", "#fff");

            normalized.forEach((d, i) => {
                 svg.append("rect")
                    .attr("x", startX + i * spacing)
                    .attr("y", d > 0 ? normY - Math.abs(d)*15 : normY) // Scale up for visibility
                    .attr("width", barWidth)
                    .attr("height", Math.abs(d) * 15)
                    .attr("fill", COLORS.output);

                 svg.append("text").attr("x", startX + i * spacing + 10).attr("y", normY + (d>0?20:-20)).text(d.toFixed(1)).attr("fill", "white").style("font-size", "10px");
            });
        };

        document.getElementById('ln-randomize').addEventListener('click', () => {
            data = Array.from({length: 5}, () => Math.floor(Math.random() * 20) - 10);
            render();
        });

        render();

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
