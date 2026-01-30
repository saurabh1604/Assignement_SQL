/**
 * Topic: 01_rnn_encoder_decoder
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['01_rnn_encoder_decoder'] = async () => {
        const descId = 'desc-rnn';
        const vizId = 'viz-rnn';
        const controlsId = 'controls-rnn';

        // 1. Populate Text Content
        document.getElementById(descId).innerHTML = `
            <p>The <strong>Encoder-Decoder</strong> architecture is the foundation of modern Neural Machine Translation.</p>
            <p>It consists of two Recurrent Neural Networks (RNNs):</p>
            <ul>
                <li><strong>Encoder:</strong> Reads the input sequence one token at a time and updates its hidden state. The final hidden state (context vector) is summarizing the entire input.</li>
                <li><strong>Decoder:</strong> Uses the context vector to generate the output sequence one token at a time.</li>
            </ul>
            <p>Mathematically, the encoder hidden state $h_t$ is updated as:</p>
            <p>$$ h_t = \\tanh(W_h h_{t-1} + W_x x_t) $$</p>
            <p>The decoder generates output $y_t$ based on its state $s_t$ and the context $c$:</p>
            <p>$$ s_t = f(s_{t-1}, y_{t-1}, c) $$</p>

            <div class="alert alert-info mt-3">
                <strong>Interactive Demo:</strong> Click "Step" to watch the information flow from "I" -> "Love" -> "AI" (Input) to the Translation.
            </div>
        `;

        // 2. Setup Controls
        const controls = document.getElementById(controlsId);
        controls.innerHTML = `
            <button id="btn-rnn-step" class="btn btn-primary"><i class="fas fa-play me-2"></i>Step Forward</button>
            <button id="btn-rnn-reset" class="btn btn-outline-secondary ms-2"><i class="fas fa-undo me-2"></i>Reset</button>
            <span id="rnn-status" class="ms-3 text-muted">Ready</span>
        `;

        // 3. Setup Visualization
        const { svg, width, height } = createSvg(vizId);

        // Config
        const inputTokens = ["I", "Love", "AI", "<EOS>"];
        const outputTokens = ["<SOS>", "J'", "aime", "l'IA"];

        let currentStep = 0;
        const maxSteps = inputTokens.length + outputTokens.length;

        // Draw Static Layout
        const startX = 50;
        const spacing = 80;
        const midY = height / 2;

        // Draw Placeholders for Encoder Steps
        const encoderGroup = svg.append("g").attr("class", "encoder-group");
        inputTokens.forEach((tok, i) => {
            // Node
            encoderGroup.append("circle")
                .attr("cx", startX + i * spacing)
                .attr("cy", midY)
                .attr("r", 20)
                .attr("fill", "#333")
                .attr("stroke", COLORS.input)
                .attr("stroke-width", 2)
                .attr("id", `enc-node-${i}`);

            // Input Token Label
            encoderGroup.append("text")
                .attr("x", startX + i * spacing)
                .attr("y", midY + 40)
                .attr("text-anchor", "middle")
                .attr("fill", COLORS.text)
                .text(tok);

            // Arrow from prev (except first)
            if (i > 0) {
                encoderGroup.append("line")
                    .attr("x1", startX + (i-1) * spacing + 20)
                    .attr("y1", midY)
                    .attr("x2", startX + i * spacing - 20)
                    .attr("y2", midY)
                    .attr("stroke", "#555")
                    .attr("stroke-width", 2)
                    .attr("marker-end", "url(#arrowhead)");
            }
        });

        // Draw Placeholders for Decoder Steps (shifted right)
        const decoderStartX = startX + (inputTokens.length) * spacing + 50;
        const decoderGroup = svg.append("g").attr("class", "decoder-group");

        outputTokens.forEach((tok, i) => {
            // Node
            decoderGroup.append("circle")
                .attr("cx", decoderStartX + i * spacing)
                .attr("cy", midY)
                .attr("r", 20)
                .attr("fill", "#333")
                .attr("stroke", COLORS.output)
                .attr("stroke-width", 2)
                .attr("id", `dec-node-${i}`);

            // Output Token Label (Initially hidden except SOS)
            decoderGroup.append("text")
                .attr("id", `dec-text-${i}`)
                .attr("x", decoderStartX + i * spacing)
                .attr("y", midY - 35)
                .attr("text-anchor", "middle")
                .attr("fill", COLORS.output)
                .attr("opacity", 0) // Hidden
                .text(tok);

             // Arrow from prev
            if (i > 0) {
                decoderGroup.append("line")
                    .attr("x1", decoderStartX + (i-1) * spacing + 20)
                    .attr("y1", midY)
                    .attr("x2", decoderStartX + i * spacing - 20)
                    .attr("y2", midY)
                    .attr("stroke", "#555")
                    .attr("stroke-width", 2)
                    .attr("marker-end", "url(#arrowhead)");
            }
        });

        // Connection between Encoder and Decoder (Context Vector)
        svg.append("line")
            .attr("x1", startX + (inputTokens.length - 1) * spacing + 20)
            .attr("y1", midY)
            .attr("x2", decoderStartX - 20)
            .attr("y2", midY)
            .attr("stroke", "#555")
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .attr("id", "context-link")
            .attr("marker-end", "url(#arrowhead)");

        // Logic to handle steps
        const updateStep = () => {
            document.getElementById('rnn-status').innerText = `Step ${currentStep} / ${maxSteps}`;

            // Reset everything if step 0
            if (currentStep === 0) {
                 svg.selectAll("circle").attr("fill", "#333");
                 svg.selectAll("[id^=dec-text]").attr("opacity", 0);
                 return;
            }

            // Logic
            if (currentStep <= inputTokens.length) {
                // Encoder Phase
                const idx = currentStep - 1;
                d3.select(`#enc-node-${idx}`)
                    .transition().duration(500)
                    .attr("fill", COLORS.hidden);
            } else {
                // Decoder Phase
                const idx = currentStep - inputTokens.length - 1;
                // Highlight Decoder Node
                 d3.select(`#dec-node-${idx}`)
                    .transition().duration(500)
                    .attr("fill", COLORS.output);

                 // Show Output Text
                 d3.select(`#dec-text-${idx}`)
                    .transition().delay(300).duration(500)
                    .attr("opacity", 1);
            }
        };

        // Event Listeners
        document.getElementById('btn-rnn-step').addEventListener('click', () => {
            if (currentStep < maxSteps) {
                currentStep++;
                updateStep();
            }
        });

        document.getElementById('btn-rnn-reset').addEventListener('click', () => {
            currentStep = 0;
            updateStep();
        });

        // Re-render MathJax
        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
