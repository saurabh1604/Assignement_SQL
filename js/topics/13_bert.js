/**
 * Topic: 13_bert
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['13_bert'] = async () => {
        const descId = 'desc-bert';
        const vizId = 'viz-bert';
        const controlsId = 'controls-bert';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p><strong>BERT</strong> (Bidirectional Encoder Representations from Transformers) is simply a stack of Transformer Encoders.</p>
            <p>Unlike OpenAI's GPT (which is a decoder stack and reads left-to-right), BERT reads the entire sequence at once. This makes it <strong>bidirectional</strong>.</p>
            <p>It creates rich representations that can be fine-tuned for many tasks like classification, Q&A, and Named Entity Recognition.</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
            <div class="text-info">BERT Base: 12 Layers, 768 Hidden Size, 12 Heads, 110M Parameters.</div>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const midX = width / 2;
        const blockW = 200;
        const blockH = 40;
        const layers = 6; // visual

        // Draw Stack
        const layerGroup = svg.append("g");

        for(let i=0; i<layers; i++) {
            const y = height - 100 - i * 50;

            layerGroup.append("rect")
                .attr("x", midX - blockW/2)
                .attr("y", y)
                .attr("width", blockW)
                .attr("height", blockH)
                .attr("fill", COLORS.hidden)
                .attr("stroke", "#fff")
                .attr("rx", 4);

            layerGroup.append("text")
                .attr("x", midX)
                .attr("y", y + 25)
                .attr("text-anchor", "middle")
                .attr("fill", "#000")
                .text(`Encoder Layer ${i+1}`);
        }

        // Inputs
        const inputs = ["T", "h", "i", "s"];
        inputs.forEach((t, i) => {
            const x = midX - 60 + i * 40;
            svg.append("circle").attr("cx", x).attr("cy", height - 30).attr("r", 15).attr("fill", COLORS.input);
            svg.append("text").attr("x", x).attr("y", height - 25).attr("text-anchor", "middle").text(t).attr("fill", "white");

            // Arrow up
            svg.append("line").attr("x1", x).attr("y1", height - 45).attr("x2", x).attr("y2", height - 60).attr("stroke", "#fff");
        });

        // Outputs
        inputs.forEach((t, i) => {
            const x = midX - 60 + i * 40;
            const yTop = height - 100 - (layers-1) * 50;

            svg.append("circle").attr("cx", x).attr("cy", yTop - 30).attr("r", 15).attr("fill", COLORS.output);
            svg.append("text").attr("x", x).attr("y", yTop - 25).attr("text-anchor", "middle").text("v").attr("fill", "white");

            // Arrow up
            svg.append("line").attr("x1", x).attr("y1", yTop).attr("x2", x).attr("y2", yTop - 15).attr("stroke", "#fff");
        });

        // Bidirectional Arrows overlay
        // Just fancy curves showing everything connects to everything inside
        const curve = svg.append("path")
            .attr("d", `M ${midX - 80} ${height/2} C ${midX} ${height/2 - 50}, ${midX} ${height/2 + 50}, ${midX + 80} ${height/2}`)
            .attr("fill", "none")
            .attr("stroke", COLORS.highlight)
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .attr("opacity", 0.5);

        svg.append("text").attr("x", midX).attr("y", height/2).attr("text-anchor", "middle").attr("fill", "#fff").style("font-weight", "bold").text("ALL <-> ALL");

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
