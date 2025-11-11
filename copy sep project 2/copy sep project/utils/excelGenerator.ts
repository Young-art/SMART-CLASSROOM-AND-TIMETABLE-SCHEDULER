import { GeneratedTimetable, TimeSlot } from "../types";

export const generateExcel = (timetableData: GeneratedTimetable, fileName: string) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const allSlots = ["09:00 - 10:00", "10:00 - 11:00", "11:00 - 12:00", "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00", "15:00 - 16:00"];
  const headers = ['Day', ...allSlots];

  let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n";

  days.forEach(day => {
    const daySchedule = timetableData.schedule[day];
    let row = [day];
    if (daySchedule && daySchedule.length > 0) {
      const classMap = new Map(daySchedule.map(cls => [(cls as TimeSlot).time, cls]));
      
      allSlots.forEach((slot, index) => {
         if (slot.includes("11:00")) {
             row.push("LUNCH BREAK");
             return;
         }
        const classInfo = classMap.get(slot) as TimeSlot | undefined;
        if (classInfo) {
          // Wrap in quotes to handle commas in the string
          if (classInfo.faculty) {
            row.push(`"${classInfo.subject} (${classInfo.faculty}, ${classInfo.room})"`);
          } else {
            row.push(`"${classInfo.subject} (${classInfo.room})"`);
          }
        } else {
          row.push("--");
        }
      });
    } else {
        // Fill empty day with placeholders
        allSlots.forEach((slot) => {
            if (slot.includes("11:00")) {
                row.push("LUNCH BREAK");
            } else {
                row.push("--")
            }
        });
    }
    csvContent += row.join(",") + "\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${fileName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
