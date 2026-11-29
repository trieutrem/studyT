(() => {
  const config = window.studyTEnrollmentConfig;
  if (!config || !window.supabase) return;
  const client = window.supabase.createClient(config.url, config.key);
  window.studyTPlannerReady = (async () => {
    const { data, error } = await client.auth.getSession();
    const uid = error ? null : data.session?.user?.id;
    const draftKey = 'huit.selection.studyt.' + (uid || 'guest');
    try {
      if (uid && localStorage.getItem(draftKey) === null) {
        const { data: saved } = await client.rpc('studyt_registration_status');
        if (saved?.courses?.length) localStorage.setItem(draftKey, JSON.stringify(saved.courses.map(course => course.id)));
      }
    } catch {}
    return {client, uid, draftKey};
  })();
})();
