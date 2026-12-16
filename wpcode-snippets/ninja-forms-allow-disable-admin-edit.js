// An immediately called anonymous wrapper function is used to isolate this snippet from any other snippets and prevent name collisions
(function () {
	let submissionsElementObserver;

	function submissionsElementObserverCallback(mutationList, observer) {
		// Note: if it's a non editable form and the edit buttons are there, this will result in another mutation which will retrigger the mutation observer; however, this is expected, won't cause an infinite loop, and ensures that toggling the buttons quickly won't result in the edit buttons coming back (I guess due to mutations getting batched and the callback firing when toggled off but not when toggled back on?)
		checkForNonEditableFormAndRemoveEditButtons();
	}

	function checkForNonEditableFormAndRemoveEditButtons() {
		try {
			if (!document.querySelector(".nf-forms-actions select#inspector-select-control-0")) {return;} // this is needed to prevent Safari from erroring out because it fires its load event much earlier than the other browsers
			const formSelector = document.querySelector(".nf-forms-actions select#inspector-select-control-0");
			const selectedFormName = formSelector.options[formSelector.selectedIndex].text;
			if (selectedFormName.includes("[No Admin Edit]")) {
				const submissionsTable = document.querySelector(".nf-submissions-table");
				submissionsTable.querySelectorAll("span.edit").forEach((editSpan) => {
					// remove the button and text (if present) from the edit span but leave the span itself otherwise Ninja Forms will error when switching to viewing trashed submissions (also ensures we won't error when rerun)
					if (!editSpan.children.length) {return;}
					editSpan.children[0].remove();
					editSpan.textContent = ""
				});
			}
		} catch (error) {
			alert("An error occurred with the Ninja Forms Allow Disable Admin Edit WPCode snippet.  Check the browser console for more details.");
			console.log(error);
			document.querySelector("#wpcontent").remove();
			return;
		}
	}

	function loadEvent(event) {
		if (document.querySelector("#nf-submissions-element")) {
			// set up monitoring for no admin edit forms and perform a check now in case the form has already been loaded (various things may cause the edit buttons to appear, such as the initial form load, switching back from trash view, showing and hiding the submission editing controls, or filtering a form (which changes the submissions without actually changing the underlying form, despite what the form selector says; at least filtering forms doesn't trigger the change event and the URL doesn't get updated), etc., so the following should cover all of our bases)
			const submissionsElement = document.querySelector("#nf-submissions-element");
			submissionsElementObserver = new MutationObserver(submissionsElementObserverCallback)
			submissionsElementObserver.observe(submissionsElement, {childList: true, subtree: true});
			checkForNonEditableFormAndRemoveEditButtons();
		}
	}

	function beforeunloadEvent(event) {
		if (document.querySelector("#nf-submissions-element")) {
			submissionsElementObserver.disconnect();
		}

		window.removeEventListener("load", loadEvent);
		window.removeEventListener("beforeunload", beforeunloadEvent);
	}

	window.addEventListener("load", loadEvent);
	window.addEventListener("beforeunload", beforeunloadEvent);
})();
