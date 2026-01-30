/**
 * Topic: 01_rnn_encoder_decoder
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['01_rnn_encoder_decoder'] = async () => {
        try {
            console.log("RNN Encoder-Decoder init starting...");
            if (!d3) console.error("D3 is missing in RNN Encoder-Decoder!");
            const descId = 'desc-rnn';
            const vizId = 'viz-rnn';
            const controlsId = 'controls-rnn';

            // 1. Content
            const descEl = document.getElementById(descId);
            if (!descEl) console.error("Desc Element not found!");
            descEl.innerHTML = `
                <p>Before Transformers, Recurrent Neural Networks (RNNs) were the standard for sequence tasks like translation.</p>

                <h4>The Sequential Bottleneck</h4>
                <p>RNNs process words <strong>one by one</strong>. To understand the word "love" at step 2, it must first process "I" at step 1. This sequential nature has a major drawback: <span style="color:#dc3545">it cannot be parallelized</span>.</p>

                <p>Mathematically, the hidden state $h_t$ (memory) depends strictly on the previous state:</p>
                <div class="alert alert-dark border-secondary">
                    $$ h_t = \\tanh(W_h h_{t-1} + W_x x_t) $$
                </div>

                <p>This creates a long chain of dependencies. If the sentence is 100 words long, the gradient has to travel back 100 steps to update the first word, often vanishing along the way.</p>
                <p>The <strong>Transformer</strong> solves this by processing all words at once (Parallelization), but let's first see how the RNN struggles.</p>

                <div class="alert alert-info mt-3">
                    <strong>Interactive Demo:</strong> Click "Step" to watch the information flow sequentially. Note how the context vector (dashed line) is the <em>only</em> link between the Encoder and Decoder.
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
            const stepBtn = document.getElementById('btn-rnn-step');
            const resetBtn = document.getElementById('btn-rnn-reset');

            if (stepBtn) {
                stepBtn.addEventListener('click', () => {
                    if (currentStep < maxSteps) {
                        currentStep++;
                        updateStep();
                    }
                });
            }

            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    currentStep = 0;
                    updateStep();
                });
            }

            // Re-render MathJax
            if (window.MathJax && window.MathJax.typesetPromise) {
                 window.MathJax.typesetPromise([document.getElementById(descId)]);
            }
        } catch (e) {
            console.error("Error in RNN Encoder-Decoder init:", e);
        }
    };

})();
