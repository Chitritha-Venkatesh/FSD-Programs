let cities = ["Bangalore", "Mumbai", "Delhi", "Chennai", "Hyderabad"];

console.log("Total no. of cities:", cities.length);

cities.push("Kolkata");

console.log("After adding a city:", cities);

cities.shift();

console.log("After removing the first city:", cities);

let city = "Chennai";

let index = cities.indexOf(city);

console.log("Index of " + city + ":", index);