// Refactored for file:// compatibility (no ES modules)

// Map topic IDs to registered global function keys (filenames without .js)
const topicMapping = {
    'topic-rnn': '01_rnn_encoder_decoder',
    'topic-rnn-issues': '02_rnn_issues',
    'topic-attention': '03_attention',
    'topic-transformer-arch': '04_transformer_arch',
    'topic-self-attention': '05_self_attention',
    'topic-position-encoding': '06_position_encoding',
    'topic-layer-norm': '07_layer_norm',
    'topic-masked-attention': '08_masked_attention',
    'topic-transformer-enc-dec': '09_transformer_enc_dec',
    'topic-residual': '10_residual',
    'topic-pre-training': '11_pre_training',
    'topic-contextual-embeddings': '12_contextual_embeddings',
    'topic-bert': '13_bert'
};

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

function switchTopic(topicId) {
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

    // 3. Invoke registered topic initialization
    const topicKey = topicMapping[topicId];
    if (topicKey && window.topics && window.topics[topicKey]) {
        console.log(`Initializing topic: ${topicKey}`);
        try {
             window.topics[topicKey]();
        } catch(e) {
            console.error(`Error initializing ${topicKey}:`, e);
        }
    } else {
        console.warn(`Topic handler not found for ${topicId} (key: ${topicKey})`);
    }

    // 4. Trigger MathJax typeset for the new content
    if (window.MathJax && window.MathJax.typesetPromise) {
        setTimeout(() => {
            window.MathJax.typesetPromise([targetSection]).catch((err) => console.log('MathJax error:', err));
        }, 100);
    }
}
