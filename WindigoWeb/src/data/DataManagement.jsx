import { useNavigate } from "react-router-dom";

const navigate = useNavigate();

const handleEdit = (record) => {
  navigate(`/hvac-filters/form/${record.id}`);
};