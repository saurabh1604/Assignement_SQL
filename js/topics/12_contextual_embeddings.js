/**
 * Topic: 12_contextual_embeddings
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['12_contextual_embeddings'] = async () => {
        const descId = 'desc-contextual-embeddings';
        const vizId = 'viz-contextual-embeddings';
        const controlsId = 'controls-contextual-embeddings';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>Traditional embeddings (like Word2Vec or GloVe) are <strong>static</strong>. The word "bank" always has the same vector, regardless of context.</p>
            <p>Transformers produce <strong>Contextual Embeddings</strong>. The representation of "bank" changes based on the surrounding words.</p>
            <ul>
                <li>"I sat by the river <strong>bank</strong>." $\\rightarrow$ Close to "water", "nature".</li>
                <li>"I went to the <strong>bank</strong> to deposit money." $\\rightarrow$ Close to "money", "finance".</li>
            </ul>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
            <div class="btn-group w-100">
                <button id="ce-static" class="btn btn-outline-light active">Static (Word2Vec)</button>
                <button id="ce-bert" class="btn btn-outline-light">Contextual (BERT)</button>
            </div>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        // 2D Vector Space
        const centerX = width / 2;
        const centerY = height / 2;

        // Reference Points
        const concepts = [
            { label: "Water", x: centerX - 100, y: centerY - 50, color: "#44f" },
            { label: "Money", x: centerX + 100, y: centerY + 50, color: "#4f4" }
        ];

        const render = (mode) => {
            svg.selectAll("*").remove();

            // Draw Grid
            svg.append("line").attr("x1", centerX).attr("y1", 20).attr("x2", centerX).attr("y2", height-20).attr("stroke", "#333");
            svg.append("line").attr("x1", 20).attr("y1", centerY).attr("x2", width-20).attr("y2", centerY).attr("stroke", "#333");

            // Draw Concepts
            concepts.forEach(c => {
                svg.append("circle").attr("cx", c.x).attr("cy", c.y).attr("r", 5).attr("fill", c.color);
                svg.append("text").attr("x", c.x).attr("y", c.y - 10).attr("text-anchor", "middle").attr("fill", c.color).text(c.label);
            });

            if (mode === 'static') {
                // Both banks are in the middle
                const x = centerX;
                const y = centerY;

                svg.append("circle").attr("cx", x).attr("cy", y).attr("r", 10).attr("fill", COLORS.highlight);
                svg.append("text").attr("x", x).attr("y", y - 15).attr("text-anchor", "middle").attr("fill", COLORS.highlight).text("Bank (Static)");

                // Sentences pointing to it
                svg.append("text").attr("x", 50).attr("y", 50).attr("fill", "#aaa").text('"River bank"');
                svg.append("line").attr("x1", 80).attr("y1", 60).attr("x2", x).attr("y2", y).attr("stroke", "#aaa").attr("stroke-dasharray", "4");

                svg.append("text").attr("x", width-100).attr("y", height-50).attr("fill", "#aaa").text('"Bank deposit"');
                svg.append("line").attr("x1", width-80).attr("y1", height-60).attr("x2", x).attr("y2", y).attr("stroke", "#aaa").attr("stroke-dasharray", "4");

            } else {
                // BERT Mode

                // Bank 1 (River)
                const x1 = centerX - 80;
                const y1 = centerY - 40;
                svg.append("circle").attr("cx", x1).attr("cy", y1).attr("r", 10).attr("fill", COLORS.attention);
                svg.append("text").attr("x", x1).attr("y", y1 - 15).attr("text-anchor", "middle").attr("fill", COLORS.attention).text("Bank (River)");

                // Bank 2 (Money)
                const x2 = centerX + 80;
                const y2 = centerY + 40;
                svg.append("circle").attr("cx", x2).attr("cy", y2).attr("r", 10).attr("fill", COLORS.attention);
                svg.append("text").attr("x", x2).attr("y", y2 - 15).attr("text-anchor", "middle").attr("fill", COLORS.attention).text("Bank (Finance)");

                 // Sentences pointing to specific
                svg.append("text").attr("x", 50).attr("y", 50).attr("fill", "#aaa").text('"River bank"');
                svg.append("line").attr("x1", 80).attr("y1", 60).attr("x2", x1).attr("y2", y1).attr("stroke", "#aaa").attr("stroke-dasharray", "4");

                svg.append("text").attr("x", width-100).attr("y", height-50).attr("fill", "#aaa").text('"Bank deposit"');
                svg.append("line").attr("x1", width-80).attr("y1", height-60).attr("x2", x2).attr("y2", y2).attr("stroke", "#aaa").attr("stroke-dasharray", "4");
            }
        };

        document.getElementById('ce-static').addEventListener('click', (e) => {
            document.querySelectorAll('.btn-group .btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            render('static');
        });

        document.getElementById('ce-bert').addEventListener('click', (e) => {
            document.querySelectorAll('.btn-group .btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            render('bert');
        });

        render('static');

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
