export const getDate = (date: Date) => {

   const prefixZero = (dateNumber: number) => {
      return dateNumber < 10 ? `0${dateNumber}` : dateNumber
   }
   
   const day = prefixZero(date.getDate());
   const month = prefixZero(date.getMonth() + 1);
   const year = date.getFullYear();
   const hour = prefixZero(date.getHours());
   const minute = prefixZero(date.getMinutes());
   const second = prefixZero(date.getSeconds());

   return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

console.log(getDate(new Date));
