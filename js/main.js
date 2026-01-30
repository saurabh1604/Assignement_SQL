
// Map topic IDs to their module paths
const topicModules = {
    'topic-rnn': './topics/01_rnn_encoder_decoder.js',
    'topic-rnn-issues': './topics/02_rnn_issues.js',
    'topic-attention': './topics/03_attention.js',
    'topic-transformer-arch': './topics/04_transformer_arch.js',
    'topic-self-attention': './topics/05_self_attention.js',
    'topic-position-encoding': './topics/06_position_encoding.js',
    'topic-layer-norm': './topics/07_layer_norm.js',
    'topic-masked-attention': './topics/08_masked_attention.js',
    'topic-transformer-enc-dec': './topics/09_transformer_enc_dec.js',
    'topic-residual': './topics/10_residual.js',
    'topic-pre-training': './topics/11_pre_training.js',
    'topic-contextual-embeddings': './topics/12_contextual_embeddings.js',
    'topic-bert': './topics/13_bert.js'
};

// Cache loaded modules to avoid re-importing
const loadedModules = {};

document.addEventListener('DOMContentLoaded', () => {
    // Attach click listeners to nav links
    const navLinks = document.querySelectorAll('#topic-nav .nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            switchTopic(targetId);
        });
    });

    // Load the default active topic (RNN)
    switchTopic('topic-rnn');
});

async function switchTopic(topicId) {
    // 1. Update Navigation UI
    document.querySelectorAll('#topic-nav .nav-link').forEach(l => {
        l.classList.remove('active');
        if (l.getAttribute('data-target') === topicId) {
            l.classList.add('active');
        }
    });

    // 2. Hide all sections, show target
    document.querySelectorAll('.topic-section').forEach(sec => {
        sec.classList.remove('active');
        sec.classList.add('d-none');
    });

    const targetSection = document.getElementById(topicId);
    if (targetSection) {
        targetSection.classList.remove('d-none');
        targetSection.classList.add('active');
    }

    // 3. Load Module if not loaded
    if (!loadedModules[topicId]) {
        try {
            const modulePath = topicModules[topicId];
            if (modulePath) {
                console.log(`Loading module: ${modulePath}`);
                const module = await import(modulePath);

                // Initialize the module if it exposes an init function
                if (module.init) {
                    module.init();
                }

                loadedModules[topicId] = module;
            }
        } catch (error) {
            console.error(`Failed to load module for ${topicId}:`, error);
        }
    } else {
        // Optional: Re-trigger animation or specific logic on re-visit
        // if (loadedModules[topicId].refresh) {
        //     loadedModules[topicId].refresh();
        // }
    }

    // 4. Trigger MathJax typeset for the new content
    if (window.MathJax) {
        // We might need to wait for DOM updates if the module injects HTML
        setTimeout(() => {
            window.MathJax.typesetPromise([targetSection]).catch((err) => console.log('MathJax error:', err));
        }, 100);
    }
}
