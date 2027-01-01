// Pengganti google.script.run: memanggil Apps Script lewat fetch
(function () {
  async function api(action, payload) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(window.API_URL)) {
      throw new Error('URL Web App di config.js belum diisi dengan benar.');
    }
    const token = sessionStorage.getItem('token48') || prompt('Masukkan kata sandi aplikasi:');
    if (!token) throw new Error('Kata sandi belum diisi.');
    // text/plain menghindari preflight CORS yang tidak didukung Apps Script
    const res = await fetch(window.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action, user: sessionStorage.getItem('user') || '', token }, payload))
    });
    const out = await res.json();
    if (!out.ok) {
      sessionStorage.removeItem('token48');
      throw new Error(out.error === 'TOKEN_SALAH' ? 'Kata sandi salah. Coba lagi.' : out.error);
    }
    sessionStorage.setItem('token48', token);
    return out.data;
  }
  function runner(ok, fail) {
    const run = (action, payload) => { api(action, payload).then(ok, e => fail(e.message)); };
    return {
      withSuccessHandler: f => runner(f, fail),
      withFailureHandler: f => runner(ok, f),
      saveAllData: (masterRows, statusRows) => run('saveAllData', { masterRows, statusRows }),
      getBacklogData: () => run('getBacklogData')
    };
  }
  window.google = { script: { run: runner(() => {}, e => alert(e)) } };
})();
