/**
 * Topic: 09_transformer_enc_dec
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['09_transformer_enc_dec'] = async () => {
        const descId = 'desc-transformer-enc-dec';
        const vizId = 'viz-transformer-enc-dec';
        const controlsId = 'controls-transformer-enc-dec';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p>The <strong>Encoder-Decoder Attention</strong> (Cross Attention) is the bridge between the two stacks.</p>
            <p>It works like standard attention, but with a twist in the inputs:</p>
            <ul>
                <li><strong>Queries (Q):</strong> Come from the previous layer of the <strong>Decoder</strong>.</li>
                <li><strong>Keys (K) & Values (V):</strong> Come from the output of the <strong>Encoder</strong>.</li>
            </ul>
            <p>This allows every position in the Decoder to attend to all positions in the input sequence.</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = ``;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const midX = width / 2;

        // Draw Encoder Block (Source of K, V)
        svg.append("rect")
            .attr("x", midX - 150)
            .attr("y", height - 100)
            .attr("width", 100)
            .attr("height", 60)
            .attr("rx", 5)
            .attr("fill", COLORS.hidden)
            .attr("stroke", "#fff");

        svg.append("text").attr("x", midX - 100).attr("y", height - 65).attr("text-anchor", "middle").attr("fill", "black").text("Encoder Output");

        // Draw Decoder Block (Source of Q)
        svg.append("rect")
            .attr("x", midX + 50)
            .attr("y", height - 100)
            .attr("width", 100)
            .attr("height", 60)
            .attr("rx", 5)
            .attr("fill", COLORS.output)
            .attr("stroke", "#fff");

        svg.append("text").attr("x", midX + 100).attr("y", height - 65).attr("text-anchor", "middle").attr("fill", "black").text("Decoder Layer");

        // Draw Cross Attention Block
        svg.append("rect")
            .attr("x", midX - 50)
            .attr("y", 100)
            .attr("width", 100)
            .attr("height", 80)
            .attr("rx", 5)
            .attr("fill", COLORS.attention)
            .attr("stroke", "#fff");

        svg.append("text").attr("x", midX).attr("y", 145).attr("text-anchor", "middle").attr("fill", "black").text("Cross Attention");

        // Arrows
        // K, V form Encoder
        svg.append("line").attr("x1", midX - 100).attr("y1", height - 100).attr("x2", midX - 30).attr("y2", 180).attr("stroke", COLORS.hidden).attr("stroke-width", 3).attr("marker-end", "url(#arrowhead)");
        svg.append("text").attr("x", midX - 80).attr("y", 250).text("K, V").attr("fill", COLORS.hidden);

        // Q from Decoder
        svg.append("line").attr("x1", midX + 100).attr("y1", height - 100).attr("x2", midX + 30).attr("y2", 180).attr("stroke", COLORS.output).attr("stroke-width", 3).attr("marker-end", "url(#arrowhead)");
        svg.append("text").attr("x", midX + 60).attr("y", 250).text("Q").attr("fill", COLORS.output);

        // Animation: Particles flowing
        const animateFlow = () => {
            // K/V Flow
            svg.append("circle")
                .attr("r", 5).attr("fill", COLORS.hidden)
                .append("animateMotion")
                .attr("dur", "2s").attr("repeatCount", "indefinite")
                .attr("path", `M ${midX-100},${height-100} L ${midX-30},180`);

            // Q Flow
            svg.append("circle")
                .attr("r", 5).attr("fill", COLORS.output)
                .append("animateMotion")
                .attr("dur", "2s").attr("repeatCount", "indefinite")
                .attr("path", `M ${midX+100},${height-100} L ${midX+30},180`);
        };

        animateFlow();

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
