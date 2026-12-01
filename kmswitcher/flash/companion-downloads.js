const repository = 'RealPlasticCheese/KMSwitcher';
const assetNames = {
    'windows-installer': /^KMSwitcher-Companion-.+-windows-x64-setup\.exe$/,
    'windows-portable': /^KMSwitcher-Companion-.+-windows-x64-portable\.zip$/,
    'linux-deb': /^kmswitcher-companion_.+_amd64\.deb$/,
    'linux-rpm': /^kmswitcher-companion-.+\.x86_64\.rpm$/,
    'linux-tar': /^KMSwitcher-Companion-.+-linux-x64\.tar\.gz$/,
};

async function showCompanionDownloads() {
    const response = await fetch(`https://api.github.com/repos/${repository}/releases/latest`, {
        signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return;

    const { tag_name: tag, assets } = await response.json();
    if (typeof tag !== 'string' || !tag || !Array.isArray(assets)) return;

    const downloads = document.getElementById('companion-downloads');
    const links = Array.from(downloads.querySelectorAll('[data-companion-download]'));
    const releasePath = `https://github.com/${repository}/releases/download/${encodeURIComponent(tag)}/`;
    const urls = links.map(link => assets.find(asset =>
        assetNames[link.dataset.companionDownload].test(asset.name) &&
        asset.browser_download_url?.startsWith(releasePath)
    )?.browser_download_url);
    if (urls.some(url => !url)) return;

    links.forEach((link, index) => { link.href = urls[index]; });
    document.getElementById('companion-version').textContent = `Companion ${tag} · `;
    downloads.hidden = false;
}

showCompanionDownloads().catch(() => {
    // The link to GitHub's latest release is available if the API request fails.
});
