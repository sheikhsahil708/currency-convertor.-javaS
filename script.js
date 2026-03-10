const URL = "https://dummyjson.com/products";
const factpara = document.querySelector("#fact");
const btn = document.querySelector("#btn")

const getData = async () => {
    console.log("Data Loading .....");
    let response = await fetch(URL);
    console.log(response)// JSON Format
    let data = await response.json();
    // console.log(data.products[0].description);
    factpara.innerText=data.products[2].description;
}

// function getData() {
//     fetch(URL)
//         .then((response) => {
//             return response.json();
//         })
//         .then((data) => {
//             console.log(data);
//             factpara.innerText = data.products[2].description;
//         })
// }



btn.addEventListener("click", getData)