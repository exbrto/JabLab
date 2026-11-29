const sessionNotes = document.querySelectorAll('.editSave');

const trashy = document.querySelectorAll('.trash')

Array.from(sessionNotes).forEach(function(element) {
      element.addEventListener('click', function(){
        const id = this.dataset.editSaveId
        const notes = document.getElementById(`notes-${id}`).value
        console.log('id:', id, 'notes:', notes)
        fetch(`/sessions/${id}`, { 
          method: 'put',            
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({notes})
        })
        .then(response => {
          if (response.ok) return response.json()
        })
        .then(data => {
          console.log(data)
          window.location.reload(true)
        })
      });
});

Array.from(trashy).forEach(function(element) {
      element.addEventListener('click', function(){
        const id = this.dataset.trashId
        fetch(`/sessions/${id}`, { 
          method: 'delete',            
        })
        .then(response => {
          if (response.ok) return response.json()
        })
        .then(data => {
          console.log(data)
          window.location.reload(true)
        })
      });
});