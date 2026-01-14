import "./CustomerConsulting.scss";
import { Trash } from "lucide-react";
import { customStyles } from "../../utils/CoustomStyle";
import { useState } from "react";
import DataTable from "react-data-table-component";

const CustomerConsulting = () => {
    const [idItem, _] = useState(null);
    // const [_, setShowPopup] = useState(false);

    const [page, setPage] = useState(1);
    const perPage = 10;

    const handleDelete = () => { }

    const item = [
        { id: 1, },
        { id: 2, },
        { id: 3, }
    ]

    const columns = [
        {
            name: 'م',
            selector: (_, idx) => (page - 1) * perPage + idx + 1,
            width: "70px"
        },
        {
            name: 'اسم العميل',
            selector: () => "Name",
            wrap: true,
        },
        {
            name: 'رقم الهاتف',
            selector: () => "01236547893",
            wrap: true,
        },
        {
            name: 'البريد الالكترونى',
            selector: () => "info@gmail.com",
            wrap: true,
        },
        {
            name: 'الدولة',
            selector: () => "مصر",
            wrap: true,
        },
        {
            name: 'الرسالة',
            selector: () => "برجاء التواصل معى فى اقرب وقت",
            wrap: true,
        },
        {
            name: 'التحكم',
            selector: (row) => (
                <div className="control">
                    {idItem === row.id ? <SmallLoad /> :
                        <>
                            <div className="list-more">
                                <button className="del" onClick={() => handleDelete(row.id)}>
                                    <Trash />
                                </button>
                            </div>
                        </>
                    }
                </div>
            ),
            width: "100px"
        },
    ];

    return (
        <div className="customer-consulting">
            <div className="head-page">
                <h2>استشارات العملاء</h2>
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

export default CustomerConsulting;