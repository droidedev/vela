try {
  if (localStorage.getItem('vela-theme') === 'night') document.documentElement.dataset.theme = 'night';
} catch { /* The theme still works for the current page with storage disabled. */ }
