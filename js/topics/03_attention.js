/**
 * Topic: 03_attention
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['03_attention'] = async () => {
        const descId = 'desc-attention';
        const vizId = 'viz-attention';
        const controlsId = 'controls-attention';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p><strong>Attention</strong> solves the bottleneck problem by allowing the decoder to "focus" on different parts of the input sequence at every step.</p>
            <p>Instead of a single static context vector, we compute a unique context vector $c_i$ for each output step $i$.</p>
            <p>$$ c_i = \\sum_{j=1}^{T_x} \\alpha_{ij} h_j $$</p>
            <p>Where $\\alpha_{ij}$ are the <strong>attention weights</strong> (how much importance the $i$-th output places on the $j$-th input).</p>
            <p>The weights are calculated using a softmax over "alignment scores":</p>
            <p>$$ \\alpha_{ij} = \\text{softmax}(\\text{score}(s_{i-1}, h_j)) $$</p>

            <div class="alert alert-info mt-3">
                <strong>Interactive Demo:</strong> Hover over the <strong>Decoder Nodes (Green)</strong> to see which Input words they are attending to. The line thickness represents the Attention Weight.
            </div>
        `;

        // 2. Controls (None strictly needed for hover, maybe a reset)
        document.getElementById(controlsId).innerHTML = `<div class="text-muted small">Hover over the green nodes to see attention distribution.</div>`;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const inputTokens = ["The", "animal", "didn't", "cross", "it"];
        const outputTokens = ["L'", "animal", "n'a", "pas", "traversé"]; // Simpler example

        // Hardcoded attention weights (approximate translation alignment)
        // Row = Decoder Step, Col = Encoder Step
        const attentionMatrix = [
            [0.9, 0.1, 0.0, 0.0, 0.0], // L' -> The (ish)
            [0.1, 0.8, 0.0, 0.1, 0.0], // animal -> animal
            [0.0, 0.0, 0.5, 0.4, 0.1], // n'a -> didn't
            [0.0, 0.0, 0.4, 0.5, 0.1], // pas -> cross (negation complex) - simplification
            [0.0, 0.1, 0.0, 0.8, 0.1]  // traversé -> cross
        ];

        const paddingX = 60;
        const paddingY = 80;
        const spacing = (width - 2 * paddingX) / (Math.max(inputTokens.length, outputTokens.length) - 1);

        // Draw Encoder Nodes (Bottom)
        const encoderNodes = inputTokens.map((tok, i) => ({
            id: `enc-${i}`,
            text: tok,
            x: paddingX + i * spacing,
            y: height - paddingY
        }));

        // Draw Decoder Nodes (Top)
        const decoderNodes = outputTokens.map((tok, i) => ({
            id: `dec-${i}`,
            text: tok,
            x: paddingX + i * spacing,
            y: paddingY,
            weights: attentionMatrix[i] || [0.2, 0.2, 0.2, 0.2, 0.2]
        }));

        // Draw Links Container (behind nodes)
        const linksGroup = svg.append("g").attr("class", "links-group");

        // Render Encoder
        const encGroups = svg.selectAll(".enc-group")
            .data(encoderNodes).enter().append("g")
            .attr("transform", d => `translate(${d.x}, ${d.y})`);

        encGroups.append("circle")
            .attr("r", 20)
            .attr("fill", "#333")
            .attr("stroke", COLORS.input)
            .attr("stroke-width", 2);

        encGroups.append("text")
            .attr("y", 40)
            .attr("text-anchor", "middle")
            .attr("fill", COLORS.text)
            .text(d => d.text);

        encGroups.append("text")
            .attr("y", 60)
            .attr("text-anchor", "middle")
            .attr("fill", "#777")
            .style("font-size", "10px")
            .text((d,i) => `h${i}`);

        // Render Decoder
        const decGroups = svg.selectAll(".dec-group")
            .data(decoderNodes).enter().append("g")
            .attr("transform", d => `translate(${d.x}, ${d.y})`)
            .style("cursor", "pointer")
            .on("mouseenter", function(event, d) {
                drawAttentionLines(d, encoderNodes);
                d3.select(this).select("circle").attr("fill", COLORS.attention);
            })
            .on("mouseleave", function() {
                linksGroup.selectAll("*").remove(); // Clear lines
                d3.select(this).select("circle").attr("fill", "#333");
            });

        decGroups.append("circle")
            .attr("r", 20)
            .attr("fill", "#333")
            .attr("stroke", COLORS.output)
            .attr("stroke-width", 2);

        decGroups.append("text")
            .attr("y", -30)
            .attr("text-anchor", "middle")
            .attr("fill", COLORS.text)
            .text(d => d.text);

        // Function to draw lines
        function drawAttentionLines(decoderNode, encoderNodes) {
            linksGroup.selectAll("*").remove();

            encoderNodes.forEach((encNode, i) => {
                const weight = decoderNode.weights[i] || 0;
                if (weight < 0.01) return; // Skip tiny weights

                linksGroup.append("line")
                    .attr("x1", decoderNode.x)
                    .attr("y1", decoderNode.y + 20)
                    .attr("x2", encNode.x)
                    .attr("y2", encNode.y - 20)
                    .attr("stroke", COLORS.attention)
                    .attr("stroke-width", weight * 10) // Thickness = weight
                    .attr("opacity", weight) // Opacity = weight
                    .attr("stroke-linecap", "round");

                // Add label on line
                 linksGroup.append("text")
                    .attr("x", (decoderNode.x + encNode.x) / 2)
                    .attr("y", (decoderNode.y + encNode.y) / 2)
                    .attr("text-anchor", "middle")
                    .attr("fill", COLORS.attention)
                    .style("font-size", "12px")
                    .text(weight.toFixed(2));
            });
        }

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
