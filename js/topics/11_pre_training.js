/**
 * Topic: 11_pre_training
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['11_pre_training'] = async () => {
        const descId = 'desc-pre-training';
        const vizId = 'viz-pre-training';
        const controlsId = 'controls-pre-training';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>Before fine-tuning on specific tasks, Transformers like BERT are <strong>pre-trained</strong> on massive amounts of text.</p>
            <p>The key task is <strong>Masked Language Modeling (MLM)</strong>:</p>
            <ol>
                <li>Take a sentence.</li>
                <li>Randomly replace 15% of words with <code>[MASK]</code>.</li>
                <li>Ask the model to predict the missing words based on the context (both left and right).</li>
            </ol>
            <p>This forces the model to learn deep contextual relationships.</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
            <div class="alert alert-dark">Click a word below to mask it and see BERT's prediction.</div>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const sentence = ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"];

        // Fake predictions map
        const predictions = {
            "The": ["A", "The", "Some"],
            "quick": ["slow", "fast", "quick"],
            "brown": ["black", "red", "white"],
            "fox": ["cat", "dog", "wolf"],
            "jumps": ["runs", "walks", "hops"],
            "over": ["on", "under", "around"],
            "lazy": ["active", "tired", "old"],
            "dog": ["cat", "mat", "log"]
        };

        const midY = height / 2;
        const spacing = width / (sentence.length + 1);

        // Draw tokens
        const tokens = sentence.map((word, i) => ({
            word: word,
            x: (i + 1) * spacing,
            y: midY,
            masked: false
        }));

        const render = () => {
            svg.selectAll(".token-group").remove();

            const groups = svg.selectAll(".token-group")
                .data(tokens)
                .enter().append("g")
                .attr("class", "token-group")
                .attr("transform", d => `translate(${d.x}, ${d.y})`)
                .style("cursor", "pointer")
                .on("click", (e, d) => {
                    // Reset all
                    tokens.forEach(t => t.masked = false);
                    // Mask clicked
                    d.masked = true;
                    render();
                });

            // Token Box
            groups.append("rect")
                .attr("x", -25).attr("y", -15)
                .attr("width", 50).attr("height", 30)
                .attr("rx", 5)
                .attr("fill", d => d.masked ? COLORS.highlight : COLORS.input)
                .attr("stroke", "#fff");

            // Text
            groups.append("text")
                .attr("text-anchor", "middle")
                .attr("dy", 5)
                .attr("fill", "#fff")
                .text(d => d.masked ? "[MASK]" : d.word);

            // Predictions (if masked)
            const maskedToken = tokens.find(t => t.masked);
            if (maskedToken) {
                 const preds = predictions[maskedToken.word] || ["???"];

                 // Draw prediction bubbles above
                 const predGroup = svg.append("g")
                    .attr("transform", `translate(${maskedToken.x}, ${maskedToken.y - 60})`);

                 preds.forEach((p, i) => {
                     predGroup.append("text")
                        .attr("y", -i * 20)
                        .attr("text-anchor", "middle")
                        .attr("fill", COLORS.output)
                        .text(`${p} ${(0.9 - i*0.2).toFixed(2)}`);
                 });

                 predGroup.append("text").attr("y", 20).attr("text-anchor", "middle").attr("fill", "#aaa").text("Predictions");

                 // Connecting lines
                 svg.selectAll(".token-group").each(function(d) {
                     if (d === maskedToken) return;
                     svg.append("line")
                        .attr("x1", d.x).attr("y1", d.y - 20)
                        .attr("x2", maskedToken.x).attr("y2", maskedToken.y - 60)
                        .attr("stroke", COLORS.attention)
                        .attr("opacity", 0.3);
                 });
            }
        };

        render();

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
