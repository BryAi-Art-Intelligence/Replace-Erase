/* CLOSE SEARCH KEYBOARD ON RETURN */

document.addEventListener('keydown', function(e){

  const search = document.getElementById('codeSearch');

  if(!search || document.activeElement !== search) return;

  if(e.key === 'Enter' || e.keyCode === 13){

    e.preventDefault();
    search.blur();

  }

}, true);

/* SEARCH CODE — JUMP TO MATCH */

(function(){

  let activeMatch = null;

document.addEventListener('focusout', function(e){

    if(e.target.id !== 'codeSearch') return;

    const query = e.target.value.trim().toLowerCase();

    if(activeMatch){
      activeMatch.classList.remove('search-match');
      activeMatch = null;
    }

    if(!query) return;

    const lines = document.querySelectorAll(
      '#codeView .code-line'
    );

    for(const line of lines){

      if(line.textContent.toLowerCase().includes(query)){

        activeMatch = line;

        line.classList.add('search-match');

        line.scrollIntoView({
          behavior:'smooth',
          block:'center',
          inline:'nearest'
        });

        break;

      }

    }

  });

})();

/* SEARCH — TAP TO RESET */

(function(){

document.addEventListener('pointerdown', function(e){

    const search = document.getElementById('codeSearch');

    const match = document.querySelector(
      '#codeView .search-match'
    );

    if(!search || !match) return;

    const number = match.firstElementChild;

    const tappedSearch = e.target === search;

    const tappedNumber = number &&
      number.contains(e.target);

    if(!tappedSearch && !tappedNumber) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    search.value = '';

    search.dispatchEvent(
  new Event('focusout', { bubbles:true })
);

    search.blur();

  }, true);

})();
