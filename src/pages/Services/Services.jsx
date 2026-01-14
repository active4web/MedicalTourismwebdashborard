import { useState } from "react";
import { customStyles } from "../../utils/CoustomStyle";
import "./Services.scss";
import DataTable from "react-data-table-component";
import { Edit, Eye, Trash } from "lucide-react";

const Services = () => {
    // const token = getUserToken();
    const [idItem, setIdItem] = useState(null);
    const [type, setType] = useState(null);
    const [_, setShowPopup] = useState(false);

    const [page, setPage] = useState(1);
    const perPage = 10;

    const handleDelete = () => { }

    const item = [
        {
            id: 1,
            name: "Name Test",
            short_description: "Description Test Service"
        },
        {
            id: 2,
            name: "Name Test",
            short_description: "Description Test Service"
        },
        {
            id: 3,
            name: "Name Test",
            short_description: "Description Test Service"
        }
    ]

    const columns = [
        {
            name: 'م',
            selector: (_, idx) => (page - 1) * perPage + idx + 1,
            width: "70px"
        },
        {
            name: 'الصورة',
            selector: () => (
                <div className="img">
                    <img src="/no-image.webp" alt="image" />
                </div>
            ),
            width: "200px"
        },
        {
            name: 'اسم الخدمة',
            selector: row => row.name,
            wrap: true,
        },
        {
            name: 'وصف قصير',
            selector: row => row.short_description,
            wrap: true,
        },
        {
            name: 'التحكم',
            selector: (row) => (
                <div className="control">
                    {idItem === row.id && type === "del" ? <SmallLoad /> :
                        <>
                            <div className="list-more">
                                <button className="show" onClick={() => {
                                    setType("show")
                                    setIdItem(row.id)
                                    setShowPopup(true)
                                }}>
                                    <Eye />
                                </button>

                                <button className="edit" onClick={() => {
                                    setType("edit")
                                    setIdItem(row.id)
                                    setShowPopup(true)
                                }}>
                                    <Edit />
                                </button>

                                <button className="del" onClick={() => handleDelete(row.id)}>
                                    <Trash />
                                </button>
                            </div>
                        </>
                    }
                </div>
            ),
            width: "200px"
        },
    ];

    return (
        <div className="services">
            <div className="head-page">
                <h2>الخدمات</h2>
                <button>اضافة خدمة</button>
            </div>

            <div className="table">
                <DataTable
                    noDataComponent="لا توجد بيانات متاحة حالياً"
                    columns={columns}
                    data={item || []}
                    pagination
                    paginationPerPage={10}
                    customStyles={customStyles}
                    paginationComponentOptions={{
                        rowsPerPageText: "عدد الصفوف في الصفحة:",
                        rangeSeparatorText: "من",
                        noRowsPerPage: false,
                        selectAllRowsItem: false,
                    }}
                    onChangePage={(page) => setPage(page)}
                />
            </div>
        </div>
    );
}

export default Services;