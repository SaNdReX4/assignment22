const addNewUserBtn = document.getElementById("addNewUser");
const userFormDialog = document.getElementById("userFormDialog");
const usersTableBody = document.getElementById("users-table-body");

const regForm = document.querySelector("#registration-form");

if (regForm) {
  try {
    addNewUserBtn.addEventListener("click", () => {
      regForm.reset();
      userId.value = "";
      userFormDialog.showModal();
    });

    userFormDialog.querySelector("#close").addEventListener("click", () => {
      userFormDialog.close();
    });
  } catch (err) {
    console.log("Element not found: ", err);
  } finally {
  }
}

function getAllCountries() {
  fetch("https://restcountries.com/v3.1/all?fields=name,flags")
    .then((res) => {
      return res.json();
    })
    .then((result) => {
      console.log(
        result.find((country) => country.name.official === "Georgia")
      );
    })
    .catch((err) => {
      console.log("error message: ", err);
    })
    .finally(() => {
      console.log("fetch attempt finished");
    });
}

const createUserUrl = "https://borjomi.loremipsum.ge/api/register",
  getAllUsersUrl = "https://borjomi.loremipsum.ge/api/all-users",
  getSingleUserUrl = "https://borjomi.loremipsum.ge/api/get-user/120 ",
  updateUserUrl = "https://borjomi.loremipsum.ge/api/update-user/145 ",
  deleteUserUrl = "https://borjomi.loremipsum.ge/api/delete-user/145";

const userName = regForm.querySelector("#userName"),
  userSurname = regForm.querySelector("#userSurname"),
  userEmail = regForm.querySelector("#userEmail"),
  userPhone = regForm.querySelector("#userPhone"),
  userPersonalID = regForm.querySelector("#userPersonalId"),
  userZip = regForm.querySelector("#userZipCode"),
  userId = regForm.querySelector("#userId");

const dataExample = {
  first_name: "test1234",
  last_name: "test1234",
  phone: "123456789",
  id_number: "12345678909",
  email: "test@gmail.com",
  gender: "female",
  zip_code: "1245",
};

function userActions() {
  const deleteBtns = document.querySelectorAll(".delete-user-btn");
  const editBtns = document.querySelectorAll(".edit-user-btn");

  deleteBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.userId;
      if (confirm(`ნამდვილად გსურთ მომხმარებლის ${id} წაშლა?`)) {
        deleteUser(id);
      }
    });
  });

  editBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.userId;
      const data = await getSingleUser(id);

      if (data && data.users) {
        const userObj = data.users;

        userName.value = userObj.first_name || "";
        userSurname.value = userObj.last_name || "";
        userEmail.value = userObj.email || "";
        userPhone.value = userObj.phone || "";
        userPersonalID.value = userObj.id_number || "";
        userZip.value = userObj.zip_code || "";
        userId.value = userObj.id;

        const genderRadio = regForm.querySelector(
          `[name='gender'][value='${userObj.gender}']`
        );
        if (genderRadio) {
          genderRadio.checked = true;
        }

        userFormDialog.showModal();
      } else {
        console.error("Failed to fetch user data for ID:", id, data);
      }
    });
  });
}

async function getAllUsersAsync() {
  try {
    const response = await fetch("https://borjomi.loremipsum.ge/api/all-users");
    const data = await response.json();

    if (data.users && Array.isArray(data.users)) {
      usersTableBody.innerHTML = "";

      data.users.forEach((user) => {
        const row = `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.first_name}</td>
                        <td>${user.last_name}</td>
                        <td>${user.email}</td>
                        <td>${user.id_number}</td>
                        <td>${user.phone}</td>
                        <td>${user.zip_code}</td>
                        <td>${user.gender}</td>
                        <td>
                            <button class="edit-user-btn" data-user-id="${user.id}">Edit</button>
                        </td>
                        <td>
                            <button class="delete-user-btn" data-user-id="${user.id}">Delete</button>
                        </td>
                    </tr>
                `;
        usersTableBody.innerHTML += row;
      });

      userActions();
    }
  } catch (err) {
    console.log("Error fetching users: ", err);
  } finally {
  }
}

getAllUsersAsync();

async function getSingleUser(id) {
  try {
    const response = await fetch(
      `https://borjomi.loremipsum.ge/api/get-user/${id}`
    );
    const data = await response.json();
    return data;
  } catch (e) {
    console.log("Error - ", e);
    return null;
  }
}

function updateUser(userObj) {
  fetch(`https://borjomi.loremipsum.ge/api/update-user/${userObj.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userObj),
  })
    .then((res) => {
      return res.json();
    })
    .then((result) => {
      regForm.reset();
      userFormDialog.close();

      getAllUsersAsync();
    })
    .catch((err) => {
      console.error("Error updating user: ", err);
    })
    .finally(() => {});
}

function createNewUser(userData) {
  fetch("https://borjomi.loremipsum.ge/api/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  })
    .then((res) => {
      return res.json();
    })
    .then((result) => {
      regForm.reset();
      userFormDialog.close();

      getAllUsersAsync();
    })
    .catch((err) => {
      console.error("Error creating user: ", err);
    })
    .finally(() => {});
}

function deleteUser(id) {
  fetch(`https://borjomi.loremipsum.ge/api/delete-user/${id}`, {
    method: "DELETE",
  })
    .then((res) => res.json())
    .then((data) => {
      getAllUsersAsync();
    })
    .catch((err) => {
      console.error("Error deleting user: ", err);
    });
}

regForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const userData = {
    first_name: userName.value,
    last_name: userSurname.value,
    phone: userPhone.value,
    id_number: userPersonalID.value,
    email: userEmail.value,
    gender: regForm.querySelector("[name='gender']:checked")
      ? regForm.querySelector("[name='gender']:checked").value
      : "male",
    zip_code: userZip.value,
  };

  if (userId.value === "") {
    createNewUser(userData);
  } else {
    userData.id = userId.value;
    updateUser(userData);
  }
});
