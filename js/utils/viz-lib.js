/**
 * Common D3.js Visualization Helpers for Transformer Explainer
 * Global Scope Version for file:// compatibility
 */
(function() {
    const d3 = window.d3;

    // Create global namespace
    window.VizLib = {};

    // Colors
    window.VizLib.COLORS = {
        input: "#6c757d", // Grey
        hidden: "#ffc107", // Yellow/Amber
        output: "#28a745", // Green
        attention: "#0dcaf0", // Cyan/Info
        highlight: "#dc3545", // Red
        grid: "#444",
        text: "#eee"
    };

    /**
     * Creates a responsive SVG container
     * @param {string} containerId - The ID of the div to append to
     * @param {object} margin - Margins {top, right, bottom, left}
     * @returns {object} { svg, width, height }
     */
    window.VizLib.createSvg = function(containerId, margin = {top: 20, right: 20, bottom: 20, left: 20}) {
        const container = d3.select(`#${containerId}`);
        container.selectAll("*").remove(); // Clear previous

        const rect = container.node().getBoundingClientRect();
        const width = rect.width - margin.left - margin.right;
        const height = rect.height - margin.top - margin.bottom;

        const svg = container.append("svg")
            .attr("width", rect.width)
            .attr("height", rect.height)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Add a defs section for markers (arrows)
        const defs = svg.append("defs");

        defs.append("marker")
            .attr("id", "arrowhead")
            .attr("viewBox", "0 -5 10 10")
            .attr("refX", 10)
            .attr("refY", 0)
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("orient", "auto")
            .append("path")
            .attr("d", "M0,-5L10,0L0,5")
            .attr("fill", window.VizLib.COLORS.text);

        return { svg, width, height };
    };

    /**
     * Draws a grid/matrix (e.g., for Attention weights)
     * @param {object} svg - D3 selection
     * @param {number[][]} data - 2D array of values
     * @param {object} options - { x, y, cellSize, labels: {rows: [], cols: []} }
     */
    window.VizLib.drawMatrix = function(svg, data, options) {
        const { x, y, cellSize, labels, title, colorScale } = options;
        const rows = data.length;
        const cols = data[0].length;

        const g = svg.append("g")
            .attr("transform", `translate(${x}, ${y})`)
            .attr("class", "matrix-view");

        if (title) {
            g.append("text")
                .attr("x", (cols * cellSize) / 2)
                .attr("y", -10)
                .attr("text-anchor", "middle")
                .attr("fill", window.VizLib.COLORS.text)
                .style("font-size", "14px")
                .text(title);
        }

        // Default color scale if not provided (White -> Blue)
        const scale = colorScale || d3.scaleSequential()
            .domain([0, 1])
            .interpolator(d3.interpolateBlues);

        // Draw cells
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const val = data[i][j];
                g.append("rect")
                    .attr("x", j * cellSize)
                    .attr("y", i * cellSize)
                    .attr("width", cellSize)
                    .attr("height", cellSize)
                    .attr("fill", scale(val))
                    .attr("stroke", "#333")
                    .on("mouseover", function(event) {
                        d3.select(this).attr("stroke", "white").attr("stroke-width", 2);
                        showTooltip(event, `Value: ${val.toFixed(3)}`);
                    })
                    .on("mouseout", function() {
                        d3.select(this).attr("stroke", "#333").attr("stroke-width", 1);
                        hideTooltip();
                    });

                // Optional: Draw text value inside
                if (cellSize > 30) {
                     g.append("text")
                        .attr("x", j * cellSize + cellSize / 2)
                        .attr("y", i * cellSize + cellSize / 2 + 4)
                        .attr("text-anchor", "middle")
                        .attr("fill", val > 0.5 ? "white" : "black")
                        .style("font-size", "10px")
                        .style("pointer-events", "none")
                        .text(val.toFixed(2));
                }
            }
        }

        // Draw Labels
        if (labels) {
            if (labels.rows) {
                g.selectAll(".row-label")
                    .data(labels.rows)
                    .enter().append("text")
                    .attr("x", -5)
                    .attr("y", (d, i) => i * cellSize + cellSize / 2 + 4)
                    .attr("text-anchor", "end")
                    .attr("fill", window.VizLib.COLORS.text)
                    .style("font-size", "12px")
                    .text(d => d);
            }
            if (labels.cols) {
                g.selectAll(".col-label")
                    .data(labels.cols)
                    .enter().append("text")
                    .attr("x", (d, i) => i * cellSize + cellSize / 2)
                    .attr("y", -5) // Move above title if tight, or rotate
                    .attr("text-anchor", "start")
                    .attr("transform", (d, i) => `rotate(-45, ${i * cellSize + cellSize / 2}, -5)`)
                    .attr("fill", window.VizLib.COLORS.text)
                    .style("font-size", "12px")
                    .text(d => d);
            }
        }

        return g;
    };

    /**
     * Draws a simple token box
     */
    window.VizLib.drawToken = function(svg, text, x, y, color = window.VizLib.COLORS.input) {
        const g = svg.append("g").attr("transform", `translate(${x}, ${y})`);

        g.append("rect")
            .attr("width", 40)
            .attr("height", 25)
            .attr("rx", 4)
            .attr("fill", color)
            .attr("stroke", "#fff");

        g.append("text")
            .attr("x", 20)
            .attr("y", 17)
            .attr("text-anchor", "middle")
            .attr("fill", "#fff")
            .style("font-size", "12px")
            .text(text);

        return g;
    };

    // Simple Tooltip (Private to this IIFE scope, but helper function exposed indirectly via handlers above?
    // Wait, handlers use it. We need it inside.)
    const tooltip = d3.select("body").append("div")
        .attr("class", "viz-tooltip")
        .style("position", "absolute")
        .style("background", "rgba(0,0,0,0.8)")
        .style("color", "#fff")
        .style("padding", "5px 10px")
        .style("border-radius", "4px")
        .style("pointer-events", "none")
        .style("opacity", 0)
        .style("z-index", 1000);

    function showTooltip(event, html) {
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(html)
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 28) + "px");
    }

    function hideTooltip() {
        tooltip.transition().duration(500).style("opacity", 0);
    }

    /**
     * Math Utils for calculation
     */
    window.VizLib.MathUtils = {
        softmax: (arr) => {
            const max = Math.max(...arr);
            const exps = arr.map(x => Math.exp(x - max));
            const sum = exps.reduce((a, b) => a + b, 0);
            return exps.map(x => x / sum);
        },
        dot: (v1, v2) => v1.map((x, i) => x * v2[i]).reduce((m, n) => m + n),
        randomMatrix: (rows, cols) => Array.from({length: rows}, () => Array.from({length: cols}, () => Math.random()))
    };

})();
