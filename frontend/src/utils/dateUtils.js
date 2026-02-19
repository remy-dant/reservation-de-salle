// Obtenir le lundi de la semaine en cours
export const getMonday = (date = new Date()) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Ajuster si dimanche
    return new Date(d.setDate(diff));
};

// Obtenir le vendredi de la semaine en cours
export const getFriday = (date = new Date()) => {
    const monday = getMonday(date);
    return new Date(monday.setDate(monday.getDate() + 4));
};

// Formater une date en YYYY-MM-DD
export const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Formater une date en format français (JJ/MM/AAAA)
export const formatDateFr = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

// Obtenir le nom du jour en français
export const getDayName = (date) => {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    return days[new Date(date).getDay()];
};

// Ajouter/soustraire des jours
export const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

// Obtenir les dates de la semaine (lundi au vendredi)
export const getWeekDates = (startDate) => {
    const dates = [];
    const monday = getMonday(startDate);

    for (let i = 0; i < 5; i++) {
        dates.push(addDays(monday, i));
    }

    return dates;
};
