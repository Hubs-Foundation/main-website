async function loadEvent() {
	if (document.querySelector("#nf-submissions-element")) {
		let formSelector = document.querySelector(".nf-forms-actions select#inspector-select-control-0");
		if (!formSelector) {
			alert("An error occurred with the Ninja Forms Allow Disable Admin Edit WPCode snippet.  The Ninja Forms form selector couldn't be found.");
			document.querySelector("#wpcontent").remove();
			console.log("Error: Couldn't get the Ninja Forms form selector");
			return
		}

		async function removeFormEditButtonsForNonEditableForms() {
			try {
				let selectedFormName = formSelector.options[formSelector.selectedIndex].text;
				if (selectedFormName.includes("[No Admin Edit]")) {
					// while we're on a no admin edit form, continually check for edit buttons and remove them if found (it takes awhile for them to load the first time and various things may bring them back such as switching back from trash view or showing and hiding the submission editing controls)
					let submissionsTable = document.querySelector(".nf-submissions-table");
					submissionsTable.querySelectorAll("span.edit").forEach((editSpan) => {
						// remove the button and text from the edit span but leave the span itself otherwise Ninja Forms will error when switching to viewing trashed submissions (and so would we when rechecking)
						if (!editSpan.children.length) {return}
						editSpan.children[0].remove();
						editSpan.textContent = ""
					});

					await new Promise(r => setTimeout(r, 300));
					removeFormEditButtonsForNonEditableForms()
				}
			} catch (error) {
				alert("An error occurred with the Ninja Forms Allow Disable Admin Edit WPCode snippet.  Check the browser console for more details.");
				console.log(error);
				document.querySelector("#wpcontent").remove();
				return
			}
		}

		formSelector.addEventListener("change", (event) => {removeFormEditButtonsForNonEditableForms()}); // handle form changes
		removeFormEditButtonsForNonEditableForms(); // handle initial form load
	}
}
window.addEventListener("load", (event) => {loadEvent()});
