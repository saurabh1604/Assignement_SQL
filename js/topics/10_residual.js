/**
 * Topic: 10_residual
 */
(function() {
    const d3 = window.d3;
    const VizLib = window.VizLib;
    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;


    window.topics = window.topics || {};
    window.topics['10_residual'] = async () => {
        const descId = 'desc-residual';
        const vizId = 'viz-residual';
        const controlsId = 'controls-residual';

        // 1. Content
        document.getElementById(descId).innerHTML = `
            <p><strong>Residual Connections</strong> (or Skip Connections) allow gradients to flow through the network directly, mitigating the vanishing gradient problem in deep networks.</p>
            <p>Instead of just $y = f(x)$, we calculate:</p>
            <p>$$ y = \text{LayerNorm}(x + f(x)) $$</p>
            <p>The signal $x$ is added to the output of the sub-layer $f(x)$. This acts like a "highway" for information.</p>
        `;

        // 2. Controls
        document.getElementById(controlsId).innerHTML = `
             <button id="res-pulse" class="btn btn-warning text-dark">Pulse Gradient</button>
        `;

        // 3. Visualization
        const { svg, width, height } = createSvg(vizId);

        const midX = width / 2;
        const bottomY = height - 50;
        const topY = 50;

        // Nodes
        const nodes = [
            { id: "input", x: midX, y: bottomY, label: "x" },
            { id: "split", x: midX, y: bottomY - 60, label: "" },
            { id: "layer", x: midX, y: height/2, label: "Sub-Layer f(x)", w: 120, h: 60, box: true },
            { id: "add", x: midX, y: topY + 60, label: "+", r: 20, circle: true },
            { id: "output", x: midX, y: topY, label: "x + f(x)" }
        ];

        // Draw connections
        // Path 1: Through Layer
        svg.append("line").attr("x1", midX).attr("y1", bottomY).attr("x2", midX).attr("y2", bottomY - 60).attr("stroke", "#fff").attr("stroke-width", 2);
        svg.append("line").attr("x1", midX).attr("y1", bottomY - 60).attr("x2", midX).attr("y2", height/2 + 30).attr("stroke", "#fff").attr("stroke-width", 2).attr("marker-end", "url(#arrowhead)");
        svg.append("line").attr("x1", midX).attr("y1", height/2 - 30).attr("x2", midX).attr("y2", topY + 80).attr("stroke", "#fff").attr("stroke-width", 2).attr("marker-end", "url(#arrowhead)");

        // Path 2: Skip Connection (Curved)
        const curvePath = `M ${midX} ${bottomY - 60} C ${midX + 150} ${bottomY - 100}, ${midX + 150} ${topY + 100}, ${midX + 20} ${topY + 60}`;
        svg.append("path")
            .attr("d", curvePath)
            .attr("fill", "none")
            .attr("stroke", COLORS.attention)
            .attr("stroke-width", 3)
            .attr("stroke-dasharray", "5,5")
            .attr("id", "skip-path")
            .attr("marker-end", "url(#arrowhead)");

        // Draw Nodes
        nodes.forEach(n => {
            if (n.box) {
                svg.append("rect").attr("x", n.x - n.w/2).attr("y", n.y - n.h/2).attr("width", n.w).attr("height", n.h).attr("fill", "#444").attr("stroke", "#fff");
                svg.append("text").attr("x", n.x).attr("y", n.y + 5).attr("text-anchor", "middle").attr("fill", "#fff").text(n.label);
            } else if (n.circle) {
                 svg.append("circle").attr("cx", n.x).attr("cy", n.y).attr("r", n.r).attr("fill", "#444").attr("stroke", "#fff");
                 svg.append("text").attr("x", n.x).attr("y", n.y + 5).attr("text-anchor", "middle").attr("fill", "#fff").text(n.label);
            } else {
                 svg.append("text").attr("x", n.x).attr("y", n.y).attr("text-anchor", "middle").attr("fill", "#fff").text(n.label);
            }
        });

        // Animation
        document.getElementById('res-pulse').addEventListener('click', () => {
            // Particle on Skip Connection
            svg.append("circle")
                .attr("r", 8).attr("fill", COLORS.attention)
                .append("animateMotion")
                .attr("dur", "1.5s").attr("repeatCount", "1")
                .attr("path", curvePath)
                .on("end", function() { d3.select(this.parentNode).remove(); });

             // Particle on Main Path
             const mainPath = `M ${midX} ${bottomY - 60} L ${midX} ${height/2 + 30} M ${midX} ${height/2 - 30} L ${midX} ${topY + 80}`;
             // Simplified for animateMotion, need continuous path or two animations.
             // Just visual hack:
             svg.append("circle")
                .attr("cx", midX).attr("cy", bottomY - 60).attr("r", 5).attr("fill", "#fff")
                .transition().duration(500).attr("cy", height/2 + 30)
                .transition().delay(500).duration(500).attr("cy", topY + 80)
                .remove();
        });

        if (window.MathJax) {
             window.MathJax.typesetPromise([document.getElementById(descId)]);
        }
    };

})();
