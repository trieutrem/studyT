(() => {
  const config = window.studyTEnrollmentConfig;
  if (!config || !window.supabase) return;
  const mode = new URLSearchParams(location.search).get('mode');
  const client = window.supabase.createClient(config.url, config.key, mode ? {auth:{
    storage:sessionStorage,storageKey:'studyt-course-session',detectSessionInUrl:false
  }} : undefined);
  window.studyTPlannerReady = (async () => {
    const { data, error } = await client.auth.getSession();
    const uid = error ? null : data.session?.user?.id;
    const draftKey = 'huit.selection.studyt.' + (uid || 'guest') + (mode==='simulation'?'.simulation':'');
    try {
      if (uid && mode!=='simulation' && localStorage.getItem(draftKey) === null) {
        const { data: saved } = await client.rpc('studyt_registration_status');
        if (saved?.courses?.length) localStorage.setItem(draftKey, JSON.stringify(saved.courses.map(course => course.id)));
      }
    } catch {}
    return {client, uid, draftKey};
  })();
})();
