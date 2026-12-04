// Completa las URL públicas del prospecto. Deja vacíos los canales que no tenga.
const socialLinks = {
  facebook: 'https://www.facebook.com/profile.php?id=61576734000647',
  messenger: 'https://m.me/61576734000647',
  instagram: 'https://www.instagram.com/losleonesautospa/',
  tiktok: '',
};

document.querySelectorAll('[data-social]').forEach(link => {
  const url = socialLinks[link.dataset.social];
  if (!url) return;
  link.href = url;
  link.hidden = false;
});
