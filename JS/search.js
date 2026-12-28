/* CLOSE SEARCH KEYBOARD ON RETURN */

document.addEventListener('keydown', function(e){

  const search = document.getElementById('codeSearch');

  if(!search || document.activeElement !== search) return;

  if(e.key === 'Enter' || e.keyCode === 13){

    e.preventDefault();
    search.blur();

  }

}, true);

/* SEARCH CODE — MATCH NAVIGATION */

(function(){

  let matches = [];
  let currentIndex = 0;

  function showMatch(){

    document.querySelectorAll('#codeView .search-match')
      .forEach(line => line.classList.remove('search-match'));

    const line = matches[currentIndex];

    if(!line) return;

    line.classList.add('search-match');

    line.scrollIntoView({
      behavior:'smooth',
      block:'center',
      inline:'nearest'
    });

  }

  window.RESearchActive = function(){
    return matches.length > 0;
  };

  window.RESearchMove = function(direction){

    if(!matches.length) return;

    currentIndex =
      (currentIndex + direction + matches.length)
      % matches.length;

    showMatch();

  };

  document.addEventListener('focusout', function(e){

    if(e.target.id !== 'codeSearch') return;

    const query = e.target.value.trim().toLowerCase();

    matches = [];
    currentIndex = 0;

    document.querySelectorAll('#codeView .search-match')
      .forEach(line => line.classList.remove('search-match'));

    if(query){

      matches = Array.from(
        document.querySelectorAll('#codeView .code-line')
      ).filter(line =>
        line.textContent.toLowerCase().includes(query)
      );

      showMatch();

    }

    window.ReplaceEraseHistory.update();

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
