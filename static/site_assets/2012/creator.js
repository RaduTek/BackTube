/* Video Manager's checkboxes. Without JavaScript, the buttons work and "Add to" has one too.
   No syntax or DOM methods newer than IE 8. */
(function () {
    var form = document.getElementById('vm-form');
    var all = document.getElementById('vm-all');
    if (!form || !all) {
        return;
    }
    var boxes = [];
    var inputs = form.getElementsByTagName('input');
    for (var i = 0; i < inputs.length; i++) {
        if (inputs[i].name === 'video_id') {
            boxes.push(inputs[i]);
        }
    }
    var to = document.getElementById('vm-to');
    var add = document.getElementById('vm-add');
    var remove = document.getElementById('vm-remove');

    function update() {
        var checked = 0;
        for (var i = 0; i < boxes.length; i++) {
            checked += boxes[i].checked ? 1 : 0;
        }
        all.checked = checked > 0 && checked === boxes.length;
        to.disabled = !checked;
        if (remove) {
            remove.disabled = !checked;
        }
    }

    all.style.display = '';
    add.style.display = 'none';
    all.onclick = function () {
        for (var i = 0; i < boxes.length; i++) {
            boxes[i].checked = all.checked;
        }
        update();
    };
    for (var j = 0; j < boxes.length; j++) {
        boxes[j].onclick = update;
    }
    to.onchange = function () {
        if (to.value) {
            add.click();
        }
    };
    update();
})();
