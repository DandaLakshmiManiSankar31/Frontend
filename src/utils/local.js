function setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getData(key) {
    const data = localStorage.getItem(key)
    return JSON.parse(data);
}

function clearData() {
    localStorage.clear();
}

export {setData, getData, clearData};