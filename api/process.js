module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { type, colors, angle, shape, stops } = req.body;

    // Validate license (demo mode allows basic features)
    const licenseKey = req.headers['x-license-key'];
    const isLicensed = licenseKey && licenseKey.startsWith('LMS_');

    if (!isLicensed && type === 'conic') {
      return res.status(403).json({
        error: 'Premium feature. Please upgrade.',
        upgrade_url: 'https://profitbridge.lemonsqueezy.com/checkout/buy/css-gradient-studio-001'
      });
    }

    // Validate colors
    if (!colors || !Array.isArray(colors) || colors.length < 2) {
      return res.status(400).json({ error: 'At least 2 colors required' });
    }

    // Generate CSS
    let css = '';
    const colorString = stops
      ? colors.map((c, i) => `${c} ${stops[i] || ''}`).join(', ')
      : colors.join(', ');

    if (type === 'linear') {
      css = `background: linear-gradient(${angle || 90}deg, ${colorString});`;
    } else if (type === 'radial') {
      css = `background: radial-gradient(${shape || 'circle'}, ${colorString});`;
    } else if (type === 'conic') {
      css = `background: conic-gradient(${colorString});`;
    } else {
      return res.status(400).json({ error: 'Invalid gradient type. Use: linear, radial, or conic' });
    }

    // Generate additional CSS variants
    const variants = {
      standard: css,
      webkit: css.replace('background:', 'background:').replace('linear-gradient', '-webkit-linear-gradient').replace('radial-gradient', '-webkit-radial-gradient'),
      moz: css.replace('linear-gradient', '-moz-linear-gradient').replace('radial-gradient', '-moz-radial-gradient'),
      ms: `filter: progid:DXImageTransform.Microsoft.gradient(startColorstr='${colors[0]}', endColorstr='${colors[colors.length-1]}');`
    };

    res.json({
      css,
      variants,
      type,
      colors,
      angle,
      shape,
      licensed: isLicensed,
      message: isLicensed ? 'Full access' : 'Demo mode - upgrade for premium features'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
