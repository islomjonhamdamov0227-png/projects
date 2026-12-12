const fs = require('fs');
const path = require('path');

module.exports = (req, res) => {
    try {
        const assetsPath = path.join(process.cwd(), 'assets');
        if (!fs.existsSync(assetsPath)) {
            return res.status(200).json([]);
        }

        const entries = fs.readdirSync(assetsPath);
        const zipFiles = entries
            .filter(file => file.toLowerCase().endsWith('.zip'))
            .map(file => {
                const stats = fs.statSync(path.join(assetsPath, file));
                return {
                    name: file,
                    size: stats.size,
                    path: `assets/${encodeURIComponent(file)}`
                };
            });

        res.setHeader('Cache-Control', 'no-store');
        return res.status(200).json(zipFiles);
    } catch (error) {
        return res.status(500).json({ error: 'Assets papkasini oqishda xatolik' });
    }
};
