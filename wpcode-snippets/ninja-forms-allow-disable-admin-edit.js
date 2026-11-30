async function loadEvent() {
	if (document.querySelector("#nf-submissions-element")) {
		while(!document.querySelector(".nf-forms-actions select#inspector-select-control-0")) {await new Promise(r => setTimeout(r, 100));}
		let formSelector = document.querySelector(".nf-forms-actions select#inspector-select-control-0");
		if (formSelector) {
			async function removeFormEditButtonsForNonEditableForms() {
				if (formSelector.value == 0) {return} // no form has been selected yet
				// wait for the old form to unload
				while(formSelector.value != wp.data.RegistryConsumer._currentValue.stores["ninja-forms/submissions"].store.getState().currentForm) {await new Promise(r => setTimeout(r, 100));}
				// wait for the new form to load
				while(!(document.querySelector(".nf-submissions-table #the-list td").textContent.includes("no submission") || document.querySelector(".nf-submissions-table #the-list td .nf-submissions-cell"))) {await new Promise(r => setTimeout(r, 100));}

				let selectedFormName = formSelector.options[formSelector.selectedIndex].text;
				if (selectedFormName.includes("[No Admin Edit]")) {
					document.querySelectorAll(".nf-submissions-table span.edit").forEach((editSpan) => {
						if (!editSpan.children.length) {return}
						editSpan.children[0].remove();
						editSpan.textContent = ""
					}); // remove the button and text from the edit span but leave the span itself otherwise Ninja Forms will error when switching to viewing trashed submissions (and so would we when rechecking)

					// while we're on a no admin edit form, continually recheck incase something's brought back the edit buttons (such as switching back from trash view or showing and hiding the submission editing controls)
					await new Promise(r => setTimeout(r, 300));
					removeFormEditButtonsForNonEditableForms()
				}
			}
			formSelector.addEventListener("change", (event) => {removeFormEditButtonsForNonEditableForms()}); // handle form changes
			removeFormEditButtonsForNonEditableForms(); // handle initial form load
		}
	}
}
window.addEventListener("load", (event) => {loadEvent()});
