document.querySelectorAll('input[name="unsubscribe_reason"]').forEach(function(element) {
    element.addEventListener('change', function() {
        var customReasonGroup = document.getElementById('custom-reason-group');
        if (document.getElementById('reason4').checked) {
            customReasonGroup.style.display = 'block';
        } else {
            customReasonGroup.style.display = 'none';
        }
    });
});