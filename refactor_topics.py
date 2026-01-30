import os

topics_dir = 'js/topics'

def refactor_file(filename):
    filepath = os.path.join(topics_dir, filename)
    with open(filepath, 'r') as f:
        content = f.read()

    # Determine topic ID (filename without extension)
    topic_id = filename.replace('.js', '')

    new_content = "/**\n * Topic: " + topic_id + "\n */\n"
    new_content += "(function() {\n"
    new_content += "    const d3 = window.d3;\n"
    new_content += "    const VizLib = window.VizLib;\n"
    new_content += "    const { createSvg, drawMatrix, drawToken, MathUtils, COLORS } = VizLib;\n\n"

    # Process content
    lines = content.split('\n')
    inside_init = False

    for line in lines:
        # Skip imports
        if line.strip().startswith('import') or line.strip().startswith('const d3 = window.d3'):
            continue

        # Transform export init
        if 'export const init = async () => {' in line:
            new_content += "    window.topics = window.topics || {};\n"
            new_content += f"    window.topics['{topic_id}'] = async () => {{\n"
            inside_init = True
            continue

        new_content += "    " + line + "\n"

    new_content += "})();\n"

    with open(filepath, 'w') as f:
        f.write(new_content)
    print(f"Refactored {filename}")

for filename in os.listdir(topics_dir):
    if filename.endswith('.js'):
        refactor_file(filename)
