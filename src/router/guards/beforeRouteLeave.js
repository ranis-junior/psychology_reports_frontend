export default {
    beforeRouteLeave(to, from, next) {
        if (this.unsavedChanges) {
            const confirmExit = confirm('Tem certeza que deseja sair? As alterações serão perdidas.');
            if (!confirmExit) {
                next(false); // Cancela a navegação
                return;
            }
        }
        next(); // Permite sair
    }
};