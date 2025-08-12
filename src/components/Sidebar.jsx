import { useState, useEffect } from "react";

function Sidebar({ staffList, setStaffList }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Rotative");
  const [gender, setGender] = useState("Male");

  //overview
  const totalMembers = staffList.length;
  const totalMales = staffList.filter((m) => m.gender === "Male").length;
  const totalFemales = staffList.filter((m) => m.gender === "Female").length;
  const totalRotatives = staffList.filter((m) => m.type === "Rotative").length;
  const totalNightOnly = staffList.filter((m) => m.type === "Night").length;

  //animacao
  const [showRotatives, setShowRotatives] = useState(false);

  //membros

  //filtros
  const rotativeList = staffList.filter((member) => member.type === "Rotative");

  const maleRotativeList = staffList.filter(
    (member) => member.gender === "Male" && member.type === "Rotative"
  );
  const femaleRotativeList = staffList.filter(
    (member) => member.gender === "Female" && member.type === "Rotative"
  );

  const nightOnlyList = staffList.filter((member) => member.type === "Night");

  console.log(`Debug ${(nightOnlyList, rotativeList)}`);

  const handleAdd = () => {
    if (!name.trim()) return;

    const newMember = {
      id: Date.now(),
      name: name.trim(),
      type,
      gender,
    };

    console.log("Novo membro:", newMember);
    const updatedList = [...staffList, newMember];
    setStaffList(updatedList);

    console.log("Atualizado:", updatedList);
    console.log("Salvo no localStorage:", localStorage.getItem("staffList"));

    setName("");
    setType("Rotative");
  };

  function deleteActiveNames(id) {
    const updatedList = staffList.filter((member) => member.id !== id);

    setStaffList(updatedList);
  }

  return (
    <aside className="sidebar" id="left-sidebar">
      <h2>Team Members</h2>
      <div className="input-group">
        <input
          type="text"
          id="staff-name"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          id="staff-type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="Rotative">Rotative</option>
          <option value="Night">Night Only</option>
        </select>

        <select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          id="staff-gender"
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
        <button id="add-staff" onClick={handleAdd}>
          Add
        </button>
      </div>
      <h2 className="members-name-h2">Active Members</h2>
      <ul id="staff-list">
        {staffList.map((member) => (
          <li id="active-list-names" key={member.id}>
            {member.name}{" "}
            <span>
              ({member.type} ‣ {member.gender})
            </span>{" "}
            <button
              onClick={() => deleteActiveNames(member.id)}
              id="delete-name-button"
            >
              x
            </button>
          </li>
        ))}
      </ul>
      <button onClick={() => setShowRotatives(!showRotatives)}>
        Rotative Members {showRotatives ? "▲" : "▼"}
      </button>

      <div className={`rotatives-list ${showRotatives ? "show" : "hide"}`}>
        <h2 className="rotative-h2">Rotative Males</h2>
        <ul>
          {maleRotativeList.map((member) => (
            <li id="active-list-names" key={member.id}>
              {member.name} ({member.type} ‣ {member.gender})
            </li>
          ))}
        </ul>

        <h2 className="rotative-h2">Rotative Females</h2>
        <ul>
          {femaleRotativeList.map((member) => (
            <li id="active-list-names" key={member.id}>
              {member.name} ({member.type} ‣ {member.gender})
            </li>
          ))}
        </ul>
      </div>
      <ul>
        <h2 className="rotative-h2">Team Overview</h2>
        <li>Total Members: {totalMembers}</li>
        <li>Males: {totalMales}</li>
        <li>Females: {totalFemales}</li>
        <li>Rotative: {totalRotatives}</li>
        <li>Night Only: {totalNightOnly}</li>
      </ul>
    </aside>
  );
}

export default Sidebar;
