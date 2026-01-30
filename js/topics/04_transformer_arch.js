/**
 * Topic: 04_transformer_arch
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['04_transformer_arch'] = async () => {
        const descId = 'desc-transformer-arch';
        const vizId = 'viz-transformer-arch';
        const controlsId = 'controls-transformer-arch';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>The <strong>Transformer</strong> architecture, introduced in "Attention is All You Need" (2017), dispenses with recurrence entirely.</p>
            <p>It follows an Encoder-Decoder structure but uses stacked <strong>Self-Attention</strong> and Point-wise, fully connected layers.</p>
            <ul>
                <li><strong>Encoder (Left):</strong> A stack of $N=6$ identical layers. Each layer has two sub-layers: Multi-Head Self-Attention and a Feed Forward Network.</li>
                <li><strong>Decoder (Right):</strong> Also a stack of $N=6$ layers. In addition to the two sub-layers, it has a third sub-layer that performs Multi-Head Attention over the output of the encoder stack.</li>
            </ul>
            <div class="alert alert-info mt-3">
                <strong>Interactive Diagram:</strong> Hover over the blocks in the diagram to learn what they do.
            </div>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = ``;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        // Draw simplified block diagram
        // Left Stack (Encoder), Right Stack (Decoder)

        const blockWidth = 140;
        const blockHeight = 40;
        const centerX_Enc = width * 0.3;
        const centerX_Dec = width * 0.7;
        const bottomY = height - 50;

        // Helper to draw a block
        const drawBlock = (x, y, text, color, info) => {
            const g = svg.append("g")
                .attr("transform", `translate(${x - blockWidth/2}, ${y - blockHeight/2})`)
                .style("cursor", "help");

            g.append("rect")
                .attr("width", blockWidth)
                .attr("height", blockHeight)
                .attr("rx", 5)
                .attr("fill", color)
                .attr("stroke", "#fff");

            g.append("text")
                .attr("x", blockWidth/2)
                .attr("y", blockHeight/2 + 5)
                .attr("text-anchor", "middle")
                .attr("fill", "#fff")
                .style("font-size", "12px")
                .text(text);

            // Tooltip interaction
            g.on("mouseover", (event) => {
                // Highlight
                g.select("rect").attr("stroke", COLORS.highlight).attr("stroke-width", 3);

                // Show info in controls area (or tooltip)
                document.getElementById(controlsId).innerHTML = `
                    <div class="card bg-secondary text-white">
                        <div class="card-body py-2">
                            <strong>${text}:</strong> ${info}
                        </div>
                    </div>
                `;
            }).on("mouseout", () => {
                 g.select("rect").attr("stroke", "#fff").attr("stroke-width", 1);
            });
        };

        // Encoder Stack
        drawBlock(centerX_Enc, bottomY, "Inputs", COLORS.input, "The input tokens converted to vectors.");
        drawBlock(centerX_Enc, bottomY - 60, "Positional Encoding", "#555", "Injects information about the relative or absolute position of the tokens.");

        // Encoder Layer (Repeated)
        const encLayerY = bottomY - 140;
        svg.append("rect")
            .attr("x", centerX_Enc - blockWidth/2 - 10)
            .attr("y", encLayerY - 80)
            .attr("width", blockWidth + 20)
            .attr("height", 170)
            .attr("fill", "none")
            .attr("stroke", "#777")
            .attr("stroke-dasharray", "5,5");

        svg.append("text").attr("x", centerX_Enc + blockWidth/2 + 20).attr("y", encLayerY).text("Nx").attr("fill", "#fff");

        drawBlock(centerX_Enc, encLayerY + 40, "Multi-Head Attention", COLORS.attention, "The mechanism that looks at other words in the sentence to understand context.");
        drawBlock(centerX_Enc, encLayerY - 40, "Feed Forward", COLORS.hidden, "A simple fully connected neural network applied to each position separately.");

        // Decoder Stack
        drawBlock(centerX_Dec, bottomY, "Outputs (shifted)", COLORS.output, "The previous output tokens used to predict the next one.");
        drawBlock(centerX_Dec, bottomY - 60, "Positional Encoding", "#555", "Injects position info to outputs.");

        const decLayerY = bottomY - 180;
        svg.append("rect")
            .attr("x", centerX_Dec - blockWidth/2 - 10)
            .attr("y", decLayerY - 80)
            .attr("width", blockWidth + 20)
            .attr("height", 240)
            .attr("fill", "none")
            .attr("stroke", "#777")
            .attr("stroke-dasharray", "5,5");

        svg.append("text").attr("x", centerX_Dec + blockWidth/2 + 20).attr("y", decLayerY).text("Nx").attr("fill", "#fff");

        drawBlock(centerX_Dec, decLayerY + 100, "Masked Self-Attention", COLORS.attention, "Attends to previous positions in the output sequence. Masked to prevent cheating.");
        drawBlock(centerX_Dec, decLayerY + 20, "Cross Attention", COLORS.attention, "Attends to the Encoder output (Keys/Values) using Decoder queries.");
        drawBlock(centerX_Dec, decLayerY - 60, "Feed Forward", COLORS.hidden, "Process the attended information.");

        drawBlock(centerX_Dec, decLayerY - 140, "Linear", "#444", "Project back to vocabulary size.");
        drawBlock(centerX_Dec, decLayerY - 190, "Softmax", "#444", "Convert scores to probabilities.");

        // Connections (Arrows)
        // Encoder Flow
        const arrow = (x1, y1, x2, y2) => {
            svg.append("line")
                .attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)
                .attr("stroke", "#fff").attr("marker-end", "url(#arrowhead)");
        };

        arrow(centerX_Enc, bottomY - 20, centerX_Enc, bottomY - 40); // Input -> Pos
        arrow(centerX_Enc, bottomY - 80, centerX_Enc, encLayerY + 60); // Pos -> Attn
        arrow(centerX_Enc, encLayerY + 20, centerX_Enc, encLayerY - 20); // Attn -> FF

        // Cross Connection
        // From Encoder Output to Decoder Cross Attention
        svg.append("path")
            .attr("d", `M ${centerX_Enc} ${encLayerY - 80} C ${centerX_Enc} ${decLayerY + 20}, ${centerX_Enc} ${decLayerY + 20}, ${centerX_Dec - blockWidth/2 - 10} ${decLayerY + 20}`)
            .attr("fill", "none")
            .attr("stroke", COLORS.text)
            .attr("stroke-dasharray", "5,5")
            .attr("marker-end", "url(#arrowhead)");

        // Decoder Flow
        arrow(centerX_Dec, bottomY - 20, centerX_Dec, bottomY - 40);
        arrow(centerX_Dec, bottomY - 80, centerX_Dec, decLayerY + 120);
        arrow(centerX_Dec, decLayerY + 80, centerX_Dec, decLayerY + 40);
        arrow(centerX_Dec, decLayerY, centerX_Dec, decLayerY - 40);
        arrow(centerX_Dec, decLayerY - 80, centerX_Dec, decLayerY - 120);
        arrow(centerX_Dec, decLayerY - 160, centerX_Dec, decLayerY - 170);

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
