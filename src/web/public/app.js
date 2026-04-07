(async () => {
  // Fetch bot status
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    document.getElementById('stat-tag').textContent = data.tag;
    document.getElementById('stat-guilds').textContent = data.guilds;
    document.getElementById('stat-uptime').textContent = formatUptime(data.uptime);
    document.getElementById('bot-status').textContent = '🟢 Online';
  } catch {
    document.getElementById('bot-status').textContent = '🔴 Offline';
    document.getElementById('bot-status').style.background = 'rgba(237,66,69,0.15)';
    document.getElementById('bot-status').style.color = '#ED4245';
    document.getElementById('bot-status').style.borderColor = 'rgba(237,66,69,0.3)';
  }

  // Populate guild select
  try {
    const res = await fetch('/api/guilds');
    const guilds = await res.json();
    const sel = document.getElementById('guild-select');
    guilds.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name;
      sel.appendChild(opt);
    });
  } catch {}

  // Load settings when guild selected
  document.getElementById('guild-select').addEventListener('change', async (e) => {
    const guildId = e.target.value;
    const form = document.getElementById('settings-form');
    const saveStatus = document.getElementById('save-status');
    saveStatus.className = 'save-status hidden';

    if (!guildId) { form.classList.add('hidden'); return; }
    form.classList.remove('hidden');

    try {
      const res = await fetch(`/api/settings/${guildId}`);
      const settings = await res.json();
      document.getElementById('default-volume').value = settings.defaultVolume ?? 50;
      document.getElementById('dj-role').value = settings.djRole ?? '';
      document.getElementById('announce-channel').value = settings.announceChannel ?? '';
    } catch {}
  });

  // Save settings
  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const guildId = document.getElementById('guild-select').value;
    const saveStatus = document.getElementById('save-status');
    if (!guildId) return;

    const payload = {
      defaultVolume: parseInt(document.getElementById('default-volume').value, 10),
      djRole: document.getElementById('dj-role').value || null,
      announceChannel: document.getElementById('announce-channel').value || null,
    };

    try {
      const res = await fetch(`/api/settings/${guildId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        saveStatus.textContent = '✅ Settings saved successfully!';
        saveStatus.className = 'save-status success';
      } else {
        throw new Error();
      }
    } catch {
      saveStatus.textContent = '❌ Failed to save settings.';
      saveStatus.className = 'save-status error';
    }

    setTimeout(() => { saveStatus.className = 'save-status hidden'; }, 3000);
  });
})();

function formatUptime(ms) {
  if (!ms) return '–';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h`;
  if (h > 0) return `${h}h ${m % 60}m`;
  return `${m}m ${s % 60}s`;
}
