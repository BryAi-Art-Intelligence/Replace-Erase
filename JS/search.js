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

  document.addEventListener('input', function(e){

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
